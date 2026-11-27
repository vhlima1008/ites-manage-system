package br.com.ites.server.configs.Database;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.flyway.autoconfigure.FlywayDataSource;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

import javax.sql.DataSource;

@Configuration
public class FlywayCredentialConfiguration {

    @Bean
    @FlywayDataSource
    @ConditionalOnProperty(name = "DB_MIGRATION_USERNAME")
    DataSource flywayDataSource(
            @Value("${spring.datasource.url}") String url,
            @Value("${DB_MIGRATION_USERNAME:}") String username,
            @Value("${DB_MIGRATION_PASSWORD:}") String password) {
        if (username.isBlank() != password.isBlank()) {
            throw new IllegalStateException(
                    "DB_MIGRATION_USERNAME and DB_MIGRATION_PASSWORD must be configured together.");
        }

        DriverManagerDataSource dataSource = new DriverManagerDataSource();
        dataSource.setUrl(url);
        dataSource.setUsername(username);
        dataSource.setPassword(password);
        return dataSource;
    }
}
