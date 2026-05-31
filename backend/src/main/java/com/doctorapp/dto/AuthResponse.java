package com.doctorapp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AuthResponse {
    // Frontend expects these exact field names
    private String accessToken;
    private String refreshToken; // same as accessToken for now (no refresh flow in backend)
    private String userId;
    private String name;
    private String email;
    private String phone;
    private String role;
}
