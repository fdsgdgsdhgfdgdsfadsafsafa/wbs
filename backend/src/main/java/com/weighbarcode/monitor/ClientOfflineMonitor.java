package com.weighbarcode.monitor;

import com.weighbarcode.client.Client;
import com.weighbarcode.client.ClientService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;

@Component
public class ClientOfflineMonitor {
    private final ClientService clientService;
    private final AdminWebSocketHandler wsHandler;
    private final long offlineTimeoutMs;

    public ClientOfflineMonitor(
        ClientService clientService,
        AdminWebSocketHandler wsHandler,
        @Value("${weigh-barcode.client.offline-timeout-ms:15000}") long offlineTimeoutMs
    ) {
        this.clientService = clientService;
        this.wsHandler = wsHandler;
        this.offlineTimeoutMs = offlineTimeoutMs;
    }

    @Scheduled(fixedDelayString = "${weigh-barcode.client.offline-scan-interval-ms:5000}")
    public void markStaleClientsOffline() {
        Instant cutoff = Instant.now().minusMillis(offlineTimeoutMs);
        List<Client> staleClients = clientService.markOfflineBefore(cutoff);
        for (Client client : staleClients) {
            wsHandler.broadcast(new ClientStatusEvent(
                "client.status",
                client.getClientId(),
                false,
                client.isSerialConnected(),
                client.getLastWeight(),
                Instant.now()
            ));
        }
    }
}
