package com.example.focusflow.Controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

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
    public String page3() {

        return "You are saved in the database";
    }

    @GetMapping("/logout")
    public String page4() {
        return "logged out";
    }

}
