package com.weighbarcode.client;
public record HeartbeatRequest(
    String clientId, String clientType, String appVersion,
    boolean serialConnected, String serialPort,
    boolean backendConnected, String lastWeight) {}
