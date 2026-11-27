package br.com.ites.server;

import br.com.ites.server.services.User.Auth.AccountProvisioningService;
import br.com.ites.server.services.User.Auth.AuthService;
import br.com.ites.server.services.User.Auth.ClientInfo;

/** Cria contas de teste pelo mesmo caso de uso interno usado pela administração. */
final class TestAccounts {
    private TestAccounts() {}

    static AuthService.TokenPair provision(
            AccountProvisioningService accounts,
            AuthService auth,
            String email,
            String firstName,
            String lastName) {
        var user = accounts.provision(email, firstName, lastName, "StrongPass1!");
        return auth.open(user, new ClientInfo("127.0.0.1", "ITES integration tests"));
    }
}
