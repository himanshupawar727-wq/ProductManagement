package com.example.productmanagement.product.dto;

import com.example.productmanagement.product.ProductCategory;

import java.math.BigDecimal;
import java.time.Instant;

public record ProductResponse(
        Long id,
        String sku,
        String name,
        String description,
        BigDecimal price,
        Integer stockQuantity,
        ProductCategory category,
        boolean active,
        Instant createdAt,
        Instant updatedAt,
        Long version
) {
}
