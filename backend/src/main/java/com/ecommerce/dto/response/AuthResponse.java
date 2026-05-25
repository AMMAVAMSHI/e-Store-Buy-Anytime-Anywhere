package com.ecommerce.dto.response;

import lombok.*;
import java.util.List;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class AuthResponse {
    private String token;
    private Long userId;
    private String name;
    private String email;
    // List guarantees JSON array serialization — never a Set/object
    private List<String> roles;
}
