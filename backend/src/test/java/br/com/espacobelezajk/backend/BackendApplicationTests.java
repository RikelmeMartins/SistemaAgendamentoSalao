package br.com.espacobelezajk.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = "app.mensagens.ativas=false")
class BackendApplicationTests {

	@Test
	void contextLoads() {
	}

}
