package com.weighbarcode.client;
public record RegisterRequest(String clientId, String clientType, String appVersion, String ip) {}
