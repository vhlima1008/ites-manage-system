package br.com.ites.server.services.User.Auth;

public interface AuthMailGateway {
    boolean isAvailable();

    void send(String to, String subject, String html);
}
