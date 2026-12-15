package com.example.productmanagement.product;

import com.example.productmanagement.common.exception.DuplicateResourceException;
import com.example.productmanagement.common.exception.OptimisticConflictException;
import com.example.productmanagement.common.exception.ResourceNotFoundException;
import com.example.productmanagement.product.dto.PagedResponse;
import com.example.productmanagement.product.dto.ProductRequest;
import com.example.productmanagement.product.dto.ProductResponse;
import com.example.productmanagement.product.dto.ProductSummary;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;

@Service
@Transactional(readOnly = true)
public class ProductServiceImpl implements ProductService {

    private static final int LOW_STOCK_THRESHOLD = 10;

    private final ProductRepository productRepository;
    private final ProductMapper productMapper;

    public ProductServiceImpl(ProductRepository productRepository, ProductMapper productMapper) {
        this.productRepository = productRepository;
        this.productMapper = productMapper;
    }

    @Override
    public PagedResponse<ProductResponse> getProducts(
            String search,
            ProductCategory category,
            Boolean active,
            Pageable pageable
    ) {
        Page<ProductResponse> page = productRepository
                .findAll(ProductSpecifications.withFilters(search, category, active), pageable)
                .map(productMapper::toResponse);
        return PagedResponse.from(page);
    }

    @Override
    public ProductResponse getProductById(Long id) {
        return productMapper.toResponse(findProductOrThrow(id));
    }

    @Override
    public ProductSummary getSummary() {
        long totalProducts = productRepository.count();
        long activeProducts = productRepository.countByActiveTrue();
        long lowStockCount = productRepository.countByStockQuantityBetween(1, LOW_STOCK_THRESHOLD);
        long outOfStockCount = productRepository.countByStockQuantityLessThanEqual(0);
        var totalInventoryValue = productRepository.calculateTotalInventoryValue();

        return new ProductSummary(
                totalProducts,
                activeProducts,
                lowStockCount,
                outOfStockCount,
                totalInventoryValue
        );
    }

    @Override
    @Transactional
    public ProductResponse createProduct(ProductRequest request) {
        String normalizedSku = ProductMapper.normalizeSku(request.sku());
        if (productRepository.existsBySkuIgnoreCase(normalizedSku)) {
            throw new DuplicateResourceException(
                    "A product with SKU '" + normalizedSku + "' already exists."
            );
        }

        Product saved = productRepository.save(productMapper.toEntity(request));
        return productMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Product existing = findProductOrThrow(id);

        if (request.version() != null && !Objects.equals(existing.getVersion(), request.version())) {
            throw new OptimisticConflictException(
                    "Product has been updated by another user. Please refresh and retry."
            );
        }

        String normalizedSku = ProductMapper.normalizeSku(request.sku());
        if (productRepository.existsBySkuIgnoreCaseAndIdNot(normalizedSku, id)) {
            throw new DuplicateResourceException(
                    "A product with SKU '" + normalizedSku + "' already exists."
            );
        }

        productMapper.updateEntity(existing, request);
        Product updated = productRepository.saveAndFlush(existing);
        return productMapper.toResponse(updated);
    }

    @Override
    @Transactional
    public ProductResponse updateStock(Long id, Integer stockQuantity) {
        Product existing = findProductOrThrow(id);
        existing.setStockQuantity(stockQuantity);
        Product updated = productRepository.saveAndFlush(existing);
        return productMapper.toResponse(updated);
    }

    @Override
    @Transactional
    public void deleteProduct(Long id) {
        Product existing = findProductOrThrow(id);
        productRepository.delete(existing);
    }

    private Product findProductOrThrow(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Product with id " + id + " was not found."
                ));
    }
}
