package com.choco4rt.api.dto;

public record LoginResponse(String token, long expiraEnSegundos, String email) {}
