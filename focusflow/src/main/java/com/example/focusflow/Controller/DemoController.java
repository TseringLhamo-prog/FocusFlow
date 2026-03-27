package com.example.focusflow.Controller;

import java.io.IOException;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletResponse;

@RestController
public class DemoController {

    @GetMapping("/api/public")
    public String page() {
        return "Heloo world";
    }

    @GetMapping("/api/private")
    public String page2() {

        return "private stuff world";
    }

    @GetMapping("/dashboard")
    public void page3(HttpServletResponse response) throws IOException {
        response.sendRedirect("http://localhost:4200/timer");
    }

    @GetMapping("/logout")
    public String page4() {
        return "logged out";
    }

}
