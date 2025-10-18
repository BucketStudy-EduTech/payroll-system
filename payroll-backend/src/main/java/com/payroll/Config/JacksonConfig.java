package com.payroll.Config;


// Note: Is import ko check karein ki aapke paas sahi version ho
import com.fasterxml.jackson.datatype.hibernate5.jakarta.Hibernate5JakartaModule;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class JacksonConfig {

    @Bean
    public Hibernate5JakartaModule hibernateModule() {
        Hibernate5JakartaModule module = new Hibernate5JakartaModule();

        // This is the CRITICAL setting:
        // Yeh Jackson ko batata hai ki Lazy-loaded fields ko force load na kare,
        // balki unhe ignore kar de agar woh session se bahar hain (jo ki aapke case mein ho raha hai).
        module.disable(Hibernate5JakartaModule.Feature.FORCE_LAZY_LOADING);

        return module;
    }
}
