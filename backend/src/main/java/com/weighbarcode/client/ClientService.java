package com.weighbarcode.client;

import org.springframework.stereotype.Service;
import java.time.Instant;
import java.util.List;

@Service
public class ClientService {
    private final ClientRepository clientRepository;
    public ClientService(ClientRepository clientRepository) { this.clientRepository = clientRepository; }

    public Client register(RegisterRequest req) {
        Client client = clientRepository.findByClientId(req.clientId()).orElse(new Client());
        client.setClientId(req.clientId());
        client.setClientType(req.clientType());
        client.setAppVersion(req.appVersion());
        client.setIp(req.ip());
        client.setOnline(true);
        client.setLastHeartbeat(Instant.now());
        return clientRepository.save(client);
    }

    public ClientUpdateResult heartbeat(HeartbeatRequest req) {
        Client client = clientRepository.findByClientId(req.clientId()).orElse(new Client());
        boolean becameOnline = !client.isOnline();
        client.setClientId(req.clientId());
        client.setClientType(req.clientType());
        client.setAppVersion(req.appVersion());
        client.setOnline(true);
        client.setSerialConnected(req.serialConnected());
        client.setSerialPort(req.serialPort());
        client.setLastWeight(req.lastWeight());
        client.setLastHeartbeat(Instant.now());
        Client saved = clientRepository.save(client);
        return new ClientUpdateResult(saved, becameOnline);
    }

    public List<Client> markOfflineBefore(Instant cutoff) {
        List<Client> staleClients = clientRepository.findByOnlineTrueAndLastHeartbeatBefore(cutoff);
        for (Client client : staleClients) {
            client.setOnline(false);
        }
        return clientRepository.saveAll(staleClients);
    }

    public List<Client> listAll() { return clientRepository.findAllByOrderByLastHeartbeatDesc(); }

    public Client findById(String clientId) {
        return clientRepository.findByClientId(clientId)
            .orElseThrow(() -> new RuntimeException("Client not found: " + clientId));
    }
}
