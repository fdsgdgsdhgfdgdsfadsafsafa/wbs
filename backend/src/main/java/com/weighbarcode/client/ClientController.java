package com.weighbarcode.client;

import com.weighbarcode.common.ApiResponse;
import com.weighbarcode.monitor.MonitorService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ClientController {
    private final ClientService clientService;
    private final MonitorService monitorService;

    public ClientController(ClientService clientService, MonitorService monitorService) {
        this.clientService = clientService;
        this.monitorService = monitorService;
    }

    @PostMapping("/clients/register")
    public ApiResponse<Client> register(@RequestBody RegisterRequest req) {
        Client client = clientService.register(req);
        monitorService.onRegister(client);
        return ApiResponse.ok(client);
    }

    @PostMapping("/clients/heartbeat")
    public ApiResponse<Void> heartbeat(@RequestBody HeartbeatRequest req) {
        ClientUpdateResult result = clientService.heartbeat(req);
        monitorService.onHeartbeat(result.client(), result.becameOnline());
        return ApiResponse.ok();
    }

    @GetMapping("/admin/clients")
    public ApiResponse<List<Client>> listClients() {
        return ApiResponse.ok(clientService.listAll());
    }

    @GetMapping("/admin/clients/{clientId}")
    public ApiResponse<Client> getClient(@PathVariable String clientId) {
        return ApiResponse.ok(clientService.findById(clientId));
    }
}
