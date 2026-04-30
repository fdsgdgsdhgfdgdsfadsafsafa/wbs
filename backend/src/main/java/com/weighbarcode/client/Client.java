package com.weighbarcode.client;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "clients")
public class Client {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false)
    private String clientId;
    private String clientType;
    private String appVersion;
    private String ip;
    private boolean online;
    private boolean serialConnected;
    private String serialPort;
    private String lastWeight;
    private Instant lastHeartbeat;
    private Instant createdAt;

    @PrePersist
    void prePersist() { createdAt = Instant.now(); }

    public Long getId() { return id; }
    public String getClientId() { return clientId; }
    public void setClientId(String clientId) { this.clientId = clientId; }
    public String getClientType() { return clientType; }
    public void setClientType(String clientType) { this.clientType = clientType; }
    public String getAppVersion() { return appVersion; }
    public void setAppVersion(String appVersion) { this.appVersion = appVersion; }
    public String getIp() { return ip; }
    public void setIp(String ip) { this.ip = ip; }
    public boolean isOnline() { return online; }
    public void setOnline(boolean online) { this.online = online; }
    public boolean isSerialConnected() { return serialConnected; }
    public void setSerialConnected(boolean serialConnected) { this.serialConnected = serialConnected; }
    public String getSerialPort() { return serialPort; }
    public void setSerialPort(String serialPort) { this.serialPort = serialPort; }
    public String getLastWeight() { return lastWeight; }
    public void setLastWeight(String lastWeight) { this.lastWeight = lastWeight; }
    public Instant getLastHeartbeat() { return lastHeartbeat; }
    public void setLastHeartbeat(Instant lastHeartbeat) { this.lastHeartbeat = lastHeartbeat; }
    public Instant getCreatedAt() { return createdAt; }
}
