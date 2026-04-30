package com.weighbarcode.monitor;
import java.time.Instant;

public record ClientStatusEvent(
    String type, String clientId, boolean online,
    boolean serialConnected, String lastWeight, Instant ts) {}
