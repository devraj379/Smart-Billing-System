package com.devraj.smartbilling.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;

/**
 * Ensures bill_items.product_id allows NULL on existing MySQL schemas so
 * unlisted/custom POS items can be persisted safely alongside catalog items.
 */
@Component
@Slf4j
public class SchemaMigrationRunner implements ApplicationRunner {

    private final DataSource dataSource;

    public SchemaMigrationRunner(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public void run(ApplicationArguments args) {
        try (Connection connection = dataSource.getConnection()) {
            String productName = connection.getMetaData().getDatabaseProductName();
            if (productName == null || !productName.toLowerCase().contains("mysql")) {
                return;
            }

            String nullable = null;
            String checkSql = """
                    SELECT IS_NULLABLE
                    FROM INFORMATION_SCHEMA.COLUMNS
                    WHERE TABLE_SCHEMA = DATABASE()
                      AND TABLE_NAME = 'bill_items'
                      AND COLUMN_NAME = 'product_id'
                    """;
            try (PreparedStatement ps = connection.prepareStatement(checkSql);
                 ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    nullable = rs.getString("IS_NULLABLE");
                }
            }

            if ("NO".equalsIgnoreCase(nullable)) {
                try (Statement stmt = connection.createStatement()) {
                    stmt.execute("ALTER TABLE bill_items MODIFY COLUMN product_id BIGINT NULL");
                    log.info("Migrated bill_items.product_id to allow NULL for unlisted POS items.");
                }
            }
        } catch (Exception ex) {
            log.warn("Schema check for bill_items.product_id skipped: {}", ex.getMessage());
        }
    }
}
