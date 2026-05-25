package com.ecommerce.controller;

import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.entity.Category;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryRepository categoryRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Category>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(categoryRepository.findByParentIsNullAndActiveTrue()));
    }

    @GetMapping("/{id}/sub")
    public ResponseEntity<ApiResponse<List<Category>>> getSub(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(categoryRepository.findByParentIdAndActiveTrue(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Category>> create(@RequestBody Map<String, Object> body) {
        Category category = new Category();
        category.setName((String) body.get("name"));
        category.setDescription((String) body.get("description"));
        if (body.containsKey("parentId")) {
            Long parentId = Long.valueOf(body.get("parentId").toString());
            category.setParent(categoryRepository.findById(parentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Parent category not found")));
        }
        return ResponseEntity.ok(ApiResponse.success("Category created", categoryRepository.save(category)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Category>> update(@PathVariable Long id,
                                                         @RequestBody Map<String, Object> body) {
        Category cat = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        if (body.containsKey("name")) cat.setName((String) body.get("name"));
        if (body.containsKey("description")) cat.setDescription((String) body.get("description"));
        if (body.containsKey("active")) cat.setActive((Boolean) body.get("active"));
        return ResponseEntity.ok(ApiResponse.success("Category updated", categoryRepository.save(cat)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        Category cat = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        cat.setActive(false);
        categoryRepository.save(cat);
        return ResponseEntity.ok(ApiResponse.success("Category deleted", null));
    }
}
