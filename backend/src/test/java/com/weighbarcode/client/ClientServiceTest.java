package com.weighbarcode.client;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.List;
import java.util.Optional;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ClientServiceTest {
    @Mock ClientRepository clientRepository;
    @InjectMocks ClientService clientService;

    @Test
    void register_newClient_savesAndReturns() {
        RegisterRequest req = new RegisterRequest("PACK-01", "ELECTRON", "1.0.0", "192.168.1.10");
        when(clientRepository.findByClientId("PACK-01")).thenReturn(Optional.empty());
        when(clientRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        Client result = clientService.register(req);

        assertThat(result.getClientId()).isEqualTo("PACK-01");
        assertThat(result.isOnline()).isTrue();
    }

    @Test
    void heartbeat_existingClient_updatesLastSeen() {
        Client client = new Client();
        client.setClientId("PACK-01");
        client.setOnline(true);
        when(clientRepository.findByClientId("PACK-01")).thenReturn(Optional.of(client));
        when(clientRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        HeartbeatRequest req = new HeartbeatRequest("PACK-01", "ELECTRON", "1.0.0",
            true, "COM3", true, "12.35");
        clientService.heartbeat(req);

        verify(clientRepository).save(argThat(c -> "12.35".equals(c.getLastWeight())));
    }

    @Test
    void heartbeat_unknownClient_autoRegisters() {
        when(clientRepository.findByClientId("NEW-01")).thenReturn(Optional.empty());
        when(clientRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        HeartbeatRequest req = new HeartbeatRequest("NEW-01", "ELECTRON", "1.0.0",
            false, null, true, "0");
        clientService.heartbeat(req);

        verify(clientRepository, atLeastOnce()).save(any());
    }
}
