package com.example.productmanagement.product.dto;

import java.math.BigDecimal;

public record ProductSummary(
        long totalProducts,
        long activeProducts,
        long lowStockCount,
        long outOfStockCount,
        BigDecimal totalInventoryValue
) {
}
