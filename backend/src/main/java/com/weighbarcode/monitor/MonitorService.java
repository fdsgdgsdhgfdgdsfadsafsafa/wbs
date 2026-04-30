package com.weighbarcode.monitor;

import com.weighbarcode.client.Client;
import org.springframework.stereotype.Service;

@Service
public class MonitorService {
    private final AdminWebSocketHandler wsHandler;
    public MonitorService(AdminWebSocketHandler wsHandler) { this.wsHandler = wsHandler; }

    public void onRegister(Client client) {
        broadcast("client.online", client);
    }

    public void onHeartbeat(Client client, boolean becameOnline) {
        broadcast(becameOnline ? "client.online" : "client.status", client);
    }

    private void broadcast(String type, Client client) {
        wsHandler.broadcast(new ClientStatusEvent(
            type,
            client.getClientId(),
            client.isOnline(),
            client.isSerialConnected(),
            client.getLastWeight(),
            client.getLastHeartbeat()
        ));
    }
}
