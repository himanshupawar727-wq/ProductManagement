package com.example.productmanagement.product;

import com.example.productmanagement.product.dto.PagedResponse;
import com.example.productmanagement.product.dto.ProductRequest;
import com.example.productmanagement.product.dto.ProductResponse;
import com.example.productmanagement.product.dto.ProductSummary;
import org.springframework.data.domain.Pageable;

public interface ProductService {

    PagedResponse<ProductResponse> getProducts(
            String search,
            ProductCategory category,
            Boolean active,
            Pageable pageable
    );

    ProductResponse getProductById(Long id);

    ProductSummary getSummary();

    ProductResponse createProduct(ProductRequest request);

    ProductResponse updateProduct(Long id, ProductRequest request);

    ProductResponse updateStock(Long id, Integer stockQuantity);

    void deleteProduct(Long id);
}
