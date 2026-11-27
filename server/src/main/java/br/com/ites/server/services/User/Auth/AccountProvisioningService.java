package br.com.ites.server.services.User.Auth;

import br.com.ites.server.models.User.UserEntity;
import br.com.ites.server.repositories.Organization.OrganizationRepository;
import br.com.ites.server.repositories.User.UserRepository;
import br.com.ites.server.services.Organization.OrganizationAuthorizationService;
import br.com.ites.server.services.Organization.OrganizationFeatureService;
import java.time.Clock;
import java.time.Instant;
import java.util.UUID;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Provisiona contas por fluxos internos da plataforma. */
@Service
public class AccountProvisioningService {
    private final UserRepository users;
    private final OrganizationRepository organizations;
    private final OrganizationAuthorizationService authorization;
    private final OrganizationFeatureService organizationFeatures;
    private final PasswordPolicy policy;
    private final PasswordEncoder passwords;
    private final Clock clock;

    public AccountProvisioningService(
            UserRepository users,
            OrganizationRepository organizations,
            OrganizationAuthorizationService authorization,
            OrganizationFeatureService organizationFeatures,
            PasswordPolicy policy,
            PasswordEncoder passwords,
            Clock clock) {
        this.users = users;
        this.organizations = organizations;
        this.authorization = authorization;
        this.organizationFeatures = organizationFeatures;
        this.policy = policy;
        this.passwords = passwords;
        this.clock = clock;
    }

    /** Cria uma conta verificada por solicitação administrativa. */
    @Transactional
    public UserEntity provision(String rawEmail, String firstName, String lastName, String password) {
        String email = TokenTools.email(rawEmail);
        policy.validate(password, email, firstName, lastName);
        if (users.existsByEmailIgnoreCase(email))
            throw new AuthProblem(HttpStatus.CONFLICT, "EMAIL_TAKEN", "E-mail já cadastrado.");

        Instant now = clock.instant();
        UserEntity user =
                new UserEntity(
                        firstName.strip(),
                        lastName.strip(),
                        email,
                        passwords.encode(password));
        user.verifyEmail(now);
        user.changePassword(user.getPasswordHash(), now);
        try {
            user = users.insert(user);
            UUID organizationId = organizations.createPersonalFor(user);
            organizationFeatures.initializeDefaults(organizationId);
            authorization.initializeOwner(user.getId(), organizationId);
        } catch (DataIntegrityViolationException e) {
            throw new AuthProblem(HttpStatus.CONFLICT, "EMAIL_TAKEN", "E-mail já cadastrado.");
        }
        return user;
    }
}
