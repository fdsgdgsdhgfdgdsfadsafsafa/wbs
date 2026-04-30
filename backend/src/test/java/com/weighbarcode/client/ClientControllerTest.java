package com.weighbarcode.client;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ClientControllerTest {
    @Autowired MockMvc mvc;
    private String token;

    @BeforeEach
    void setup() throws Exception {
        // Get JWT token for tests
        var result = mvc.perform(post("/api/auth/login")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"username\":\"admin\",\"password\":\"password\"}"))
            .andExpect(status().isOk())
            .andReturn();
        String body = result.getResponse().getContentAsString();
        // Extract token from {"success":true,"message":"ok","data":{"token":"..."}}
        token = body.replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");
    }

    @Test
    void register_newClient_returns200() throws Exception {
        mvc.perform(post("/api/clients/register")
            .header("Authorization", "Bearer " + token)
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"clientId\":\"TEST-01\",\"clientType\":\"ELECTRON\",\"appVersion\":\"1.0.0\",\"ip\":\"127.0.0.1\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.clientId").value("TEST-01"));
    }

    @Test
    void heartbeat_returns200() throws Exception {
        mvc.perform(post("/api/clients/heartbeat")
            .header("Authorization", "Bearer " + token)
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"clientId\":\"TEST-02\",\"clientType\":\"ELECTRON\",\"appVersion\":\"1.0.0\",\"serialConnected\":true,\"serialPort\":\"COM3\",\"backendConnected\":true,\"lastWeight\":12.35,\"stable\":true}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void listClients_returns200() throws Exception {
        mvc.perform(get("/api/admin/clients")
            .header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true));
    }
}
