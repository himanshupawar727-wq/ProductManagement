package com.example.productmanagement.product;

import com.example.productmanagement.config.JpaAuditingConfig;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@Import(JpaAuditingConfig.class)
@ActiveProfiles("test")
class ProductRepositoryTest {

    @Autowired
    private ProductRepository productRepository;

    @BeforeEach
    void setUp() {
        productRepository.deleteAll();
        productRepository.save(new Product(
                "ELEC-001", "Wireless Mouse", "Ergonomic mouse",
                new BigDecimal("25.00"), 15, ProductCategory.ELECTRONICS, true
        ));
        productRepository.save(new Product(
                "ELEC-002", "USB-C Hub", "7-in-1 adapter",
                new BigDecimal("40.00"), 5, ProductCategory.ELECTRONICS, true
        ));
        productRepository.save(new Product(
                "BOOK-001", "Clean Code", "Software craftsmanship",
                new BigDecimal("30.00"), 0, ProductCategory.BOOKS, false
        ));
    }

    @Test
    void filtersBySearchCategoryAndActiveStatus() {
        var page = productRepository.findAll(
                ProductSpecifications.withFilters("mouse", ProductCategory.ELECTRONICS, true),
                PageRequest.of(0, 10)
        );

        assertThat(page.getTotalElements()).isEqualTo(1);
        assertThat(page.getContent().getFirst().getSku()).isEqualTo("ELEC-001");
        assertThat(page.getContent().getFirst().getCreatedAt()).isNotNull();
    }

    @Test
    void calculatesSummaryMetricsAccurately() {
        assertThat(productRepository.count()).isEqualTo(3);
        assertThat(productRepository.countByActiveTrue()).isEqualTo(2);
        assertThat(productRepository.countByStockQuantityBetween(1, 10)).isEqualTo(1);
        assertThat(productRepository.countByStockQuantityLessThanEqual(0)).isEqualTo(1);
        assertThat(productRepository.calculateTotalInventoryValue())
                .isEqualByComparingTo(new BigDecimal("575.00"));
    }

    @Test
    void checksSkuUniquenessIgnoringCase() {
        assertThat(productRepository.existsBySkuIgnoreCase("elec-001")).isTrue();
        assertThat(productRepository.existsBySkuIgnoreCase("NON-EXISTENT")).isFalse();
    }
}
