package com.example.productmanagement.product;

import com.example.productmanagement.common.exception.DuplicateResourceException;
import com.example.productmanagement.common.exception.OptimisticConflictException;
import com.example.productmanagement.common.exception.ResourceNotFoundException;
import com.example.productmanagement.product.dto.ProductRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceImplTest {

    @Mock
    private ProductRepository productRepository;

    private ProductServiceImpl productService;

    @BeforeEach
    void setUp() {
        productService = new ProductServiceImpl(productRepository, new ProductMapper());
    }

    @Test
    void createProductNormalizesSkuAndSaves() {
        var request = new ProductRequest(
                "  elec-900 ",
                " Studio Headphones ",
                "  Pro audio ",
                new BigDecimal("149.99"),
                12,
                ProductCategory.ELECTRONICS,
                true,
                null
        );

        when(productRepository.existsBySkuIgnoreCase("ELEC-900")).thenReturn(false);
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        var response = productService.createProduct(request);

        assertThat(response.sku()).isEqualTo("ELEC-900");
        assertThat(response.name()).isEqualTo("Studio Headphones");
        assertThat(response.description()).isEqualTo("Pro audio");
        verify(productRepository).save(any(Product.class));
    }

    @Test
    void createProductThrowsOnDuplicateSku() {
        var request = new ProductRequest(
                "ELEC-900", "Headphones", null,
                new BigDecimal("99.99"), 5, ProductCategory.ELECTRONICS, true, null
        );
        when(productRepository.existsBySkuIgnoreCase("ELEC-900")).thenReturn(true);

        assertThatThrownBy(() -> productService.createProduct(request))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("ELEC-900");
    }

    @Test
    void getProductByIdThrowsWhenMissing() {
        when(productRepository.findById(42L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> productService.getProductById(42L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void updateProductThrowsOnVersionMismatch() {
        var existing = new Product(
                "ELEC-100", "Lamp", "Desk lamp",
                new BigDecimal("49.00"), 10, ProductCategory.HOME_KITCHEN, true
        );
        var request = new ProductRequest(
                "ELEC-100", "Lamp Updated", "Desk lamp",
                new BigDecimal("59.00"), 10, ProductCategory.HOME_KITCHEN, true, 99L
        );

        when(productRepository.findById(1L)).thenReturn(Optional.of(existing));

        assertThatThrownBy(() -> productService.updateProduct(1L, request))
                .isInstanceOf(OptimisticConflictException.class);
    }
}
