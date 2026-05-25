package com.ecommerce.service;

import com.ecommerce.entity.Category;
import com.ecommerce.entity.Product;
import com.ecommerce.entity.ProductImage;
import com.ecommerce.exception.BadRequestException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.repository.CategoryRepository;
import com.ecommerce.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final CloudinaryService cloudinaryService;

    public Page<Product> getAllProducts(Pageable pageable) {
        return productRepository.findByActiveTrue(pageable);
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
    }

    public Page<Product> searchProducts(String query, Pageable pageable) {
        return productRepository.searchProducts(query, pageable);
    }

    public Page<Product> filterProducts(Long categoryId, String brand,
                                        BigDecimal minPrice, BigDecimal maxPrice, Pageable pageable) {
        return productRepository.filterProducts(categoryId, brand, minPrice, maxPrice, pageable);
    }

    public List<Product> getFeaturedProducts() {
        return productRepository.findByFeaturedTrueAndActiveTrue();
    }

    public List<Product> getNewArrivals() {
        return productRepository.findNewArrivals(PageRequest.of(0, 12));
    }

    public Page<Product> getByCategory(Long categoryId, Pageable pageable) {
        return productRepository.findByCategoryIdAndActiveTrue(categoryId, pageable);
    }

    @Transactional
    public Product createProduct(Map<String, Object> data) {
        if (data.get("name") == null || data.get("price") == null)
            throw new BadRequestException("Name and price are required");

        Product product = Product.builder()
                .name((String) data.get("name"))
                .description((String) data.get("description"))
                .price(new BigDecimal(data.get("price").toString()))
                .discountPercent(data.containsKey("discountPercent") && data.get("discountPercent") != null
                        ? new BigDecimal(data.get("discountPercent").toString()) : BigDecimal.ZERO)
                .brand((String) data.get("brand"))
                .sku((String) data.get("sku"))
                .stockQuantity(data.containsKey("stockQuantity") && data.get("stockQuantity") != null
                        ? Integer.parseInt(data.get("stockQuantity").toString()) : 0)
                .featured(data.containsKey("featured") && Boolean.TRUE.equals(data.get("featured")))
                .active(true)
                .build();

        if (data.containsKey("categoryId") && data.get("categoryId") != null) {
            Long categoryId = Long.valueOf(data.get("categoryId").toString());
            Category category = categoryRepository.findById(categoryId)
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
            product.setCategory(category);
        }
        return productRepository.save(product);
    }

    @Transactional
    public Product updateProduct(Long id, Map<String, Object> data) {
        Product product = getProductById(id);
        if (data.containsKey("name") && data.get("name") != null) product.setName((String) data.get("name"));
        if (data.containsKey("description")) product.setDescription((String) data.get("description"));
        if (data.containsKey("price") && data.get("price") != null)
            product.setPrice(new BigDecimal(data.get("price").toString()));
        if (data.containsKey("discountPercent") && data.get("discountPercent") != null)
            product.setDiscountPercent(new BigDecimal(data.get("discountPercent").toString()));
        if (data.containsKey("brand")) product.setBrand((String) data.get("brand"));
        if (data.containsKey("sku")) product.setSku((String) data.get("sku"));
        if (data.containsKey("stockQuantity") && data.get("stockQuantity") != null)
            product.setStockQuantity(Integer.parseInt(data.get("stockQuantity").toString()));
        if (data.containsKey("featured") && data.get("featured") != null)
            product.setFeatured(Boolean.TRUE.equals(data.get("featured")));
        if (data.containsKey("active") && data.get("active") != null)
            product.setActive(Boolean.TRUE.equals(data.get("active")));
        if (data.containsKey("categoryId") && data.get("categoryId") != null) {
            Long categoryId = Long.valueOf(data.get("categoryId").toString());
            product.setCategory(categoryRepository.findById(categoryId)
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found")));
        }
        return productRepository.save(product);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        product.setActive(false);
        productRepository.save(product);
    }

    @Transactional
    public Product uploadImages(Long productId, List<MultipartFile> files) {
        if (!cloudinaryService.isConfigured()) {
            throw new BadRequestException(
                "Image upload requires Cloudinary. Set cloudinary.cloud-name, " +
                "cloudinary.api-key, and cloudinary.api-secret in application.properties.");
        }
        Product product = getProductById(productId);
        boolean hasPrimary = product.getImages().stream().anyMatch(ProductImage::isPrimary);

        for (int i = 0; i < files.size(); i++) {
            MultipartFile file = files.get(i);
            if (file.isEmpty()) continue;
            String url = cloudinaryService.upload(file);
            if (url == null) continue; // upload skipped
            ProductImage img = ProductImage.builder()
                    .product(product)
                    .imageUrl(url)
                    .primary(!hasPrimary && i == 0)
                    .build();
            product.getImages().add(img);
            if (!hasPrimary && i == 0) hasPrimary = true;
        }
        return productRepository.save(product);
    }
}
