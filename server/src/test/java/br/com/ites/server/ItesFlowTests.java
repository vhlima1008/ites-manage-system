package br.com.ites.server;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import br.com.ites.server.services.User.Auth.AccountProvisioningService;
import br.com.ites.server.services.User.Auth.AuthService;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Import({TestcontainersConfiguration.class, RecordingMailGateway.class})
@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
    "auth.jwt.secret=MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
    "auth.totp-encryption-key=MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
    "auth.refresh-reuse-grace=PT0S"
})
class ItesFlowTests {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JdbcTemplate jdbc;
    @Autowired RecordingMailGateway.Inbox inbox;
    @Autowired PlatformTransactionManager transactionManager;
    @Autowired AccountProvisioningService accounts;
    @Autowired AuthService auth;
    @Autowired br.com.ites.server.services.Ites.InstitutionalHomeProvisioner institutionalHome;
    @Autowired br.com.ites.server.services.Ites.RootProjectProvisioner rootProvisioner;
    @Autowired br.com.ites.server.services.Ites.DemandService demandService;

    @Test
    void requesterDemandIsPrivateAndAdminDecisionIsAudited() throws Exception {
        String requester = register();
        String other = register();
        String admin = register();
        UUID adminId = userId(admin);
        UUID adminRole = jdbc.queryForObject("SELECT id FROM app_roles WHERE code='ADMINISTRATOR'", UUID.class);
        jdbc.update("INSERT INTO app_user_roles(user_id,role_id) VALUES(?,?)", adminId, adminRole);

        String created = mvc.perform(post("/ites/demands").header("Authorization", requester)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("capacity","OTHER","capacityOther","Moradora","service","Formação","description","Solicito oficina de gestão coletiva","urgency","HIGH"))))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        JsonNode demand = json.readTree(created);
        assertTrue(demand.get("code").asText().startsWith("ITES-"));
        assertEquals("Pendente", demand.get("status").asText());
        mvc.perform(get("/ites/demands/" + demand.get("id").asText()).header("Authorization", other))
                .andExpect(status().isNotFound());
        mvc.perform(get("/ites/demands/review").header("Authorization", requester))
                .andExpect(status().isForbidden());
        mvc.perform(post("/ites/demands/" + demand.get("id").asText() + "/decision").header("Authorization", requester)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("status","Aceita para atendimento","justification","Aprovada"))))
                .andExpect(status().isForbidden());
        String reviewQueue = mvc.perform(get("/ites/demands/review").header("Authorization", admin))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        assertTrue(reviewQueue.contains(demand.get("code").asText()));
        mvc.perform(get("/ites/demands/review").param("status", "Pendente").header("Authorization", admin))
                .andExpect(status().isOk());
        mvc.perform(post("/ites/demands/" + demand.get("id").asText() + "/decision").header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("status","Aceita para atendimento","justification","A equipe prestará atendimento"))))
                .andExpect(status().isOk());
        assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM demand_events WHERE demand_id=? AND actor_id=?", Integer.class,
                UUID.fromString(demand.get("id").asText()), adminId));
        String own = mvc.perform(get("/ites/demands").header("Authorization", requester)).andReturn().getResponse().getContentAsString();
        assertTrue(own.contains("Aceita para atendimento"));
    }

    @Test
    void onlyInitialAuthenticatedDecisionsSendGenericNotice() throws Exception {
        String requester = register();
        String admin = register();
        UUID adminId = userId(admin);
        UUID adminRole = jdbc.queryForObject("SELECT id FROM app_roles WHERE code='ADMINISTRATOR'", UUID.class);
        jdbc.update("INSERT INTO app_user_roles(user_id,role_id) VALUES(?,?)", adminId, adminRole);

        String requesterEmail = enableDemandNotifications(requester);
        String rolledBack = mvc.perform(post("/ites/demands").header("Authorization", requester)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "capacity", "GROUP",
                                "service", "Formação",
                                "description", "Demanda com decisão revertida",
                                "urgency", "LOW"))))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        UUID rolledBackId = UUID.fromString(json.readTree(rolledBack).get("id").asText());
        new TransactionTemplate(transactionManager).execute(status -> {
            demandService.decide(adminId, rolledBackId,
                    new br.com.ites.server.services.Ites.DemandService.Decision(
                            "Aceita para atendimento", "Decisão revertida", null));
            status.setRollbackOnly();
            return null;
        });
        assertEquals("Pendente", jdbc.queryForObject(
                "SELECT status FROM demands WHERE id = ?", String.class, rolledBackId));
        assertTrue(inbox.messages(requesterEmail, "Há uma atualização em sua área").isEmpty());

        List<String> statuses = List.of("Aceita para atendimento", "Recusada", "Cancelada");
        List<String> codes = new java.util.ArrayList<>();
        String acceptedDemandId = null;
        for (int index = 0; index < statuses.size(); index++) {
            String created = mvc.perform(post("/ites/demands").header("Authorization", requester)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(json.writeValueAsString(Map.of(
                                    "capacity", "GROUP",
                                    "service", "Formação",
                                    "description", "Solicitação de teste número " + index,
                                    "urgency", "LOW"))))
                    .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
            JsonNode demand = json.readTree(created);
            codes.add(demand.get("code").asText());
            if (index == 0) acceptedDemandId = demand.get("id").asText();
            mvc.perform(post("/ites/demands/" + demand.get("id").asText() + "/decision")
                            .header("Authorization", admin)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(json.writeValueAsString(Map.of(
                                    "status", statuses.get(index),
                                    "justification", "Justificativa interna de teste"))))
                    .andExpect(status().isOk());
        }

        assertEquals(3, inbox.messages(requesterEmail, "Há uma atualização em sua área").size());
        RecordingMailGateway.Inbox.Message notice = inbox.latest(
                requesterEmail, "Há uma atualização em sua área");
        assertTrue(notice.html().contains("http://localhost:3000/conta/demandas"));
        assertFalse(notice.html().contains("Aceita para atendimento"));
        assertFalse(notice.html().contains("Recusada"));
        assertFalse(notice.html().contains("Cancelada"));
        assertFalse(notice.html().contains("Justificativa interna de teste"));
        assertFalse(codes.stream().anyMatch(notice.html()::contains));

        mvc.perform(post("/ites/demands/" + acceptedDemandId + "/decision")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "status", "Em atendimento",
                                "justification", "Etapa posterior"))))
                .andExpect(status().isOk());
        assertEquals(3, inbox.messages(requesterEmail, "Há uma atualização em sua área").size());

        UUID anonymousDemandId = createAnonymousDemand(requesterEmail);
        mvc.perform(post("/ites/demands/" + anonymousDemandId + "/decision")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "status", "Aceita para atendimento",
                                "justification", "Decisão de envio público"))))
                .andExpect(status().isOk());
        assertEquals(3, inbox.messages(requesterEmail, "Há uma atualização em sua área").size());
    }

    @Test
    void failedDecisionEmailDoesNotRollbackDecision() throws Exception {
        String requester = register();
        String admin = register();
        UUID adminId = userId(admin);
        UUID adminRole = jdbc.queryForObject("SELECT id FROM app_roles WHERE code='ADMINISTRATOR'", UUID.class);
        jdbc.update("INSERT INTO app_user_roles(user_id,role_id) VALUES(?,?)", adminId, adminRole);
        String requesterEmail = enableDemandNotifications(requester);

        String created = mvc.perform(post("/ites/demands").header("Authorization", requester)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "capacity", "GROUP",
                                "service", "Formação",
                                "description", "Solicitação com falha de e-mail",
                                "urgency", "LOW"))))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        JsonNode demand = json.readTree(created);
        inbox.setFailing(true);
        try {
            mvc.perform(post("/ites/demands/" + demand.get("id").asText() + "/decision")
                            .header("Authorization", admin)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(json.writeValueAsString(Map.of(
                                    "status", "Aceita para atendimento",
                                    "justification", "A equipe prestará atendimento"))))
                    .andExpect(status().isOk());
        } finally {
            inbox.setFailing(false);
        }
        assertEquals("Aceita para atendimento", jdbc.queryForObject(
                "SELECT status FROM demands WHERE id = ?", String.class,
                UUID.fromString(demand.get("id").asText())));
        assertEquals(1, jdbc.queryForObject(
                "SELECT count(*) FROM demand_events WHERE demand_id = ?", Integer.class,
                UUID.fromString(demand.get("id").asText())));
        assertTrue(inbox.messages(requesterEmail, "Há uma atualização em sua área").isEmpty());
    }

    @Test
    void rootProjectSeparatesDraftAndPublicationAndRequiresAdministrator() throws Exception {
        String requester = register();
        String admin = register();
        UUID adminId = userId(admin);
        UUID roleId = jdbc.queryForObject("SELECT id FROM app_roles WHERE code='ADMINISTRATOR'", UUID.class);
        jdbc.update("INSERT INTO app_user_roles(user_id,role_id) VALUES(?,?)", adminId, roleId);
        institutionalHome.run(null);
        rootProvisioner.run(null);
        rootProvisioner.run(null);
        assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM projects WHERE site_role='ROOT'", Integer.class));

        JsonNode root = json.readTree(mvc.perform(get("/ites/site/root").header("Authorization", admin))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertTrue(root.get("canPublishDirectly").asBoolean());
        String projectId = root.get("projectId").asText();
        String organizationId = jdbc.queryForObject("SELECT organization_id::text FROM projects WHERE id=?", String.class,
                UUID.fromString(projectId));
        mvc.perform(get("/ites/site/root").header("Authorization", requester)).andExpect(status().isForbidden());
        mvc.perform(get("/ites/pages/inicio/draft").header("Authorization", admin)).andExpect(status().isNotFound());

        JsonNode project = json.readTree(mvc.perform(get("/projects/" + projectId).header("Authorization", admin)
                .header("X-Organization-Id", organizationId)).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());
        assertEquals("ROOT", project.get("siteRole").asText());
        JsonNode projectList = json.readTree(mvc.perform(get("/projects").param("page", "0").param("size", "10")
                .header("Authorization", admin).header("X-Organization-Id", organizationId))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertEquals("ROOT", projectList.at("/items/0/siteRole").asText());
        assertEquals(1, projectList.at("/items/0/pageCount").asInt());
        String original = project.at("/document/pages/0/blocks/0/props/title").asText();
        var document = (tools.jackson.databind.node.ObjectNode) project.get("document").deepCopy();
        ((tools.jackson.databind.node.ObjectNode) document.at("/pages/0/blocks/0/props")).put("title", original + " teste");
        String change = json.writeValueAsString(Map.of("revision", project.get("revision").asLong(), "document", document));
        mvc.perform(patch("/projects/" + projectId).header("Authorization", requester)
                .header("X-Organization-Id", organizationId).contentType(MediaType.APPLICATION_JSON).content(change))
                .andExpect(status().isForbidden());
        mvc.perform(patch("/projects/" + projectId).header("Authorization", admin)
                .header("X-Organization-Id", organizationId).contentType(MediaType.APPLICATION_JSON).content(change))
                .andExpect(status().isOk());
        JsonNode publishedBefore = json.readTree(mvc.perform(get("/ites/pages/inicio"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertEquals(original, json.readTree(publishedBefore.get("document").asText())
                .at("/pages/0/blocks/0/props/title").asText());
        mvc.perform(post("/projects/" + projectId + "/publication").header("Authorization", requester)
                .header("X-Organization-Id", organizationId).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isForbidden());
        mvc.perform(post("/projects/" + projectId + "/publication").header("Authorization", admin)
                .header("X-Organization-Id", organizationId).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isOk());
        JsonNode publishedAfter = json.readTree(mvc.perform(get("/ites/pages/inicio"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertEquals(original + " teste", json.readTree(publishedAfter.get("document").asText())
                .at("/pages/0/blocks/0/props/title").asText());
        mvc.perform(delete("/projects/" + projectId).header("Authorization", admin)
                .header("X-Organization-Id", organizationId)).andExpect(status().isConflict());
    }

    @Test
    void administratorCreatesVerifiedRequesterWithoutEmailDelivery() throws Exception {
        String admin = register();
        String requester = register();
        UUID adminId = userId(admin);
        UUID adminRole = jdbc.queryForObject("SELECT id FROM app_roles WHERE code='ADMINISTRATOR'", UUID.class);
        jdbc.update("INSERT INTO app_user_roles(user_id,role_id) VALUES(?,?)", adminId, adminRole);

        String accountJson = json.writeValueAsString(Map.of(
                "firstName", "Nova", "lastName", "Solicitante", "email", "nova-solicitante@example.invalid",
                "password", "RequesterPass45!"));
        mvc.perform(post("/ites/users").header("Authorization", requester)
                        .contentType(MediaType.APPLICATION_JSON).content(accountJson))
                .andExpect(status().isForbidden());

        String createdBody = mvc.perform(post("/ites/users").header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content(accountJson))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        JsonNode created = json.readTree(createdBody);
        UUID createdId = UUID.fromString(created.get("id").asText());
        assertTrue(createdBody.contains("nova-solicitante@example.invalid"));
        assertFalse(createdBody.contains("RequesterPass45!"));
        assertTrue(jdbc.queryForObject("SELECT email_verified_at IS NOT NULL FROM users WHERE id=?", Boolean.class, createdId));
        assertTrue(jdbc.queryForObject("SELECT EXISTS(SELECT 1 FROM app_user_roles ur JOIN app_roles r ON r.id=ur.role_id WHERE ur.user_id=? AND r.code='REQUESTER')", Boolean.class, createdId));

        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", "nova-solicitante@example.invalid", "password", "RequesterPass45!"))))
                .andExpect(status().isOk());
    }

    @Test
    void newlyRegisteredPermissionIsAutomaticallyGrantedOnlyToAdministratorRole() throws Exception {
        String admin = register();
        String requester = register();
        UUID adminId = userId(admin);
        UUID requesterId = userId(requester);
        UUID roleId = jdbc.queryForObject("SELECT id FROM app_roles WHERE code='ADMINISTRATOR'", UUID.class);
        jdbc.update("INSERT INTO app_user_roles(user_id,role_id) VALUES(?,?)",adminId,roleId);
        jdbc.update("INSERT INTO app_permissions(code,description) VALUES('analytics.future_test','Teste de grant futuro') ON CONFLICT DO NOTHING");
        assertEquals(jdbc.queryForObject("SELECT count(*) FROM app_permissions", Long.class),
                jdbc.queryForObject("SELECT count(*) FROM app_role_permissions WHERE role_id=?", Long.class, roleId));
        assertTrue(jdbc.queryForObject("SELECT EXISTS(SELECT 1 FROM app_role_permissions rp JOIN app_permissions p ON p.code=rp.permission_code WHERE rp.role_id=? AND p.code='analytics.future_test')",Boolean.class,roleId));
        assertTrue(jdbc.queryForObject("SELECT EXISTS(SELECT 1 FROM app_user_roles ur JOIN app_role_permissions rp ON rp.role_id=ur.role_id WHERE ur.user_id=? AND rp.permission_code='analytics.future_test')",Boolean.class,adminId));
        assertFalse(jdbc.queryForObject("SELECT EXISTS(SELECT 1 FROM app_user_roles ur JOIN app_role_permissions rp ON rp.role_id=ur.role_id WHERE ur.user_id=? AND rp.permission_code='analytics.future_test')",Boolean.class,requesterId));
    }

    @Test
    void analyticsAndExportsRequireExplicitAdministrativeGrants() throws Exception {
        String requester = register();
        String analyst = register();
        String admin = register();
        UUID adminId = userId(admin);
        UUID analystId = userId(analyst);
        UUID roleId = jdbc.queryForObject("SELECT id FROM app_roles WHERE code='ADMINISTRATOR'",UUID.class);
        UUID analystRole = UUID.randomUUID();
        jdbc.update("INSERT INTO app_roles(id,code,name) VALUES(?,?,?)",analystRole,"ANALYTICS_READER","Analista de leitura");
        jdbc.update("INSERT INTO app_role_permissions(role_id,permission_code) VALUES(?, 'analytics.view')",analystRole);
        jdbc.update("INSERT INTO app_user_roles(user_id,role_id) VALUES(?,?)",analystId,analystRole);
        jdbc.update("INSERT INTO app_user_roles(user_id,role_id) VALUES(?,?)",adminId,roleId);
        mvc.perform(get("/ites/analytics/demands").header("Authorization",requester)).andExpect(status().isForbidden());
        mvc.perform(get("/ites/reports/demands.csv").header("Authorization",requester)).andExpect(status().isForbidden());
        JsonNode aggregate = json.readTree(mvc.perform(get("/ites/analytics/demands").header("Authorization",analyst))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertEquals(0,aggregate.get("demands").size());
        mvc.perform(get("/ites/analytics/demands").param("search", "solicitante")
                .header("Authorization", analyst)).andExpect(status().isForbidden());
        mvc.perform(get("/ites/analytics/demands").param("urgency", "arbitrary")
                .header("Authorization", admin)).andExpect(status().isBadRequest());
        mvc.perform(get("/ites/reports/demands.csv").header("Authorization",analyst)).andExpect(status().isForbidden());
        mvc.perform(get("/ites/analytics/demands").header("Authorization",admin)).andExpect(status().isOk());
        mvc.perform(get("/ites/reports/demands.csv").header("Authorization",admin)).andExpect(status().isOk());
    }

    @Test
    void demandDashboardUsesVersionedPageStorageAndValidatesDataSources() throws Exception {
        String requester = register();
        String admin = register();
        UUID adminId = userId(admin);
        UUID roleId = jdbc.queryForObject("SELECT id FROM app_roles WHERE code='ADMINISTRATOR'",UUID.class);
        jdbc.update("INSERT INTO app_user_roles(user_id,role_id) VALUES(?,?)",adminId,roleId);
        mvc.perform(get("/ites/dashboards/demandas").header("Authorization",requester)).andExpect(status().isForbidden());
        mvc.perform(get("/ites/pages/painel-demandas")).andExpect(status().isNotFound());
        mvc.perform(get("/ites/pages/painel-demandas/draft").header("Authorization",admin)).andExpect(status().isNotFound());
        String document = json.writeValueAsString(Map.of("kind","demand-dashboard","title","Painel de teste","blocks",java.util.List.of(
                Map.of("id","status","title","Situação","dataSource","byStatus","visualization","bar","metric","total"))));
        mvc.perform(put("/ites/dashboards/demandas").header("Authorization",requester).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("revision",0,"document",json.readTree(document)))))
                .andExpect(status().isForbidden());
        mvc.perform(put("/ites/dashboards/demandas").header("Authorization",admin).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("revision",0,"document",json.readTree(document)))))
                .andExpect(status().isOk());
        JsonNode saved = json.readTree(mvc.perform(get("/ites/dashboards/demandas").header("Authorization",admin))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertTrue(saved.get("document").asText().contains("Painel de teste"));
        String invalid = json.writeValueAsString(Map.of("kind","demand-dashboard","title","Painel inválido","blocks",java.util.List.of(
                Map.of("id","unsafe","title","Consulta","dataSource","sql","visualization","table","metric","total"))));
        mvc.perform(put("/ites/dashboards/demandas").header("Authorization",admin).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("revision",1,"document",json.readTree(invalid)))))
                .andExpect(status().isBadRequest());
    }

    private String register() {
        String email = "ites-" + UUID.randomUUID() + "@example.invalid";
        return "Bearer "
                + TestAccounts.provision(accounts, auth, email, "Pessoa", "Teste")
                        .accessToken();
    }

    private String enableDemandNotifications(String bearer) throws Exception {
        JsonNode profile = json.readTree(mvc.perform(get("/auth/me").header("Authorization", bearer))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        String email = profile.get("email").asText();
        mvc.perform(post("/auth/account/demand-notifications").header("Authorization", bearer))
                .andExpect(status().isOk())
                .andDo(result -> assertTrue(json.readTree(result.getResponse().getContentAsString())
                        .get("confirmationPending").asBoolean()));
        String token = inbox.token(email, "Confirme os avisos de demandas");
        mvc.perform(post("/auth/demand-notifications/confirm")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("token", token))))
                .andExpect(status().isOk());
        return email;
    }

    private UUID createAnonymousDemand(String email) {
        UUID id = UUID.randomUUID();
        new TransactionTemplate(transactionManager).execute(status -> {
            jdbc.update("""
                    INSERT INTO demands(id, requester_id, requester_name_snapshot, requester_email_snapshot,
                        capacity, service, description, urgency)
                    VALUES (?, NULL, 'Solicitante público', ?, 'GROUP', 'Formação',
                        'Demanda anônima de teste para decisão', 'LOW')
                    """, id, email);
            jdbc.update("""
                    INSERT INTO public_demand_intakes
                        (demand_id, publication_id, publication_version, form_version_id, page_id, block_id, answers)
                    VALUES (?, ?, 1, ?, 'pagina-publica', 'formulario-publico', '[]'::jsonb)
                    """, id, UUID.randomUUID(), UUID.randomUUID());
            return null;
        });
        return id;
    }

    private UUID userId(String bearer) throws Exception {
        String token=bearer.substring("Bearer ".length());
        String profile=mvc.perform(get("/auth/me").header("Authorization",bearer)).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return UUID.fromString(json.readTree(profile).get("id").asText());
    }
}
