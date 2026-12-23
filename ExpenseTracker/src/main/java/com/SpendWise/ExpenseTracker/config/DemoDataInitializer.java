package com.SpendWise.ExpenseTracker.config;

import com.SpendWise.ExpenseTracker.model.Expense;
import com.SpendWise.ExpenseTracker.model.User;
import com.SpendWise.ExpenseTracker.repository.ExpenseRepository;
import com.SpendWise.ExpenseTracker.repository.UserRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class DemoDataInitializer implements ApplicationRunner {

    public static final String DEMO_EMAIL = "demo@spendwise.app";
    public static final String DEMO_USERNAME = "Demo User";
    public static final String DEMO_PASSWORD = "demo1234";

    private final UserRepository userRepository;
    private final ExpenseRepository expenseRepository;
    private final PasswordEncoder passwordEncoder;

    public DemoDataInitializer(
            UserRepository userRepository,
            ExpenseRepository expenseRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.expenseRepository = expenseRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        User demoUser = userRepository.findByEmail(DEMO_EMAIL).orElseGet(() -> {
            User user = new User();
            user.setEmail(DEMO_EMAIL);
            user.setUsername(DEMO_USERNAME);
            user.setPassword(passwordEncoder.encode(DEMO_PASSWORD));
            return userRepository.save(user);
        });

        if (!expenseRepository.findByUser(demoUser).isEmpty()) {
            return;
        }

        LocalDate today = LocalDate.now();
        List<Expense> seedExpenses = List.of(
                createExpense("Apartment Rent", 18500.0, "Housing", today.withDayOfMonth(1), demoUser),
                createExpense("Grocery Run", 2450.0, "Food", today.minusDays(2), demoUser),
                createExpense("Metro Pass", 1200.0, "Transport", today.minusDays(4), demoUser),
                createExpense("Electricity Bill", 1680.0, "Utilities", today.minusDays(6), demoUser),
                createExpense("Coffee & Pastry", 420.0, "Food", today.minusDays(1), demoUser),
                createExpense("Streaming Bundle", 649.0, "Entertainment", today.minusDays(8), demoUser),

                createExpense("Apartment Rent", 18500.0, "Housing", today.minusMonths(1).withDayOfMonth(1), demoUser),
                createExpense("Supermarket Weekly", 3120.0, "Food", today.minusMonths(1).withDayOfMonth(7), demoUser),
                createExpense("Fiber Internet", 999.0, "Utilities", today.minusMonths(1).withDayOfMonth(10), demoUser),
                createExpense("Dental Checkup", 1500.0, "Healthcare", today.minusMonths(1).withDayOfMonth(14), demoUser),
                createExpense("Running Shoes", 4299.0, "Shopping", today.minusMonths(1).withDayOfMonth(19), demoUser),
                createExpense("Dinner with Friends", 1850.0, "Food", today.minusMonths(1).withDayOfMonth(23), demoUser),

                createExpense("Apartment Rent", 18500.0, "Housing", today.minusMonths(2).withDayOfMonth(1), demoUser),
                createExpense("Organic Groceries", 2890.0, "Food", today.minusMonths(2).withDayOfMonth(5), demoUser),
                createExpense("Cab Rides", 940.0, "Transport", today.minusMonths(2).withDayOfMonth(12), demoUser),
                createExpense("Online Course", 2499.0, "Education", today.minusMonths(2).withDayOfMonth(15), demoUser),
                createExpense("Weekend Getaway", 6400.0, "Travel", today.minusMonths(2).withDayOfMonth(21), demoUser),

                createExpense("Apartment Rent", 18500.0, "Housing", today.minusMonths(3).withDayOfMonth(1), demoUser),
                createExpense("Monthly Groceries", 3350.0, "Food", today.minusMonths(3).withDayOfMonth(8), demoUser),
                createExpense("Gas & Water", 1150.0, "Utilities", today.minusMonths(3).withDayOfMonth(11), demoUser),
                createExpense("Concert Tickets", 2200.0, "Entertainment", today.minusMonths(3).withDayOfMonth(18), demoUser),
                createExpense("Pharmacy", 780.0, "Healthcare", today.minusMonths(3).withDayOfMonth(24), demoUser),

                createExpense("Apartment Rent", 18500.0, "Housing", today.minusMonths(4).withDayOfMonth(1), demoUser),
                createExpense("Groceries", 2670.0, "Food", today.minusMonths(4).withDayOfMonth(6), demoUser),
                createExpense("Fuel Refill", 2100.0, "Transport", today.minusMonths(4).withDayOfMonth(14), demoUser),
                createExpense("Desk Lamp", 1450.0, "Shopping", today.minusMonths(4).withDayOfMonth(20), demoUser),

                createExpense("Apartment Rent", 18500.0, "Housing", today.minusMonths(5).withDayOfMonth(1), demoUser),
                createExpense("Groceries & Produce", 2980.0, "Food", today.minusMonths(5).withDayOfMonth(9), demoUser),
                createExpense("Technical Book", 1250.0, "Education", today.minusMonths(5).withDayOfMonth(16), demoUser),
                createExpense("Electricity Bill", 1540.0, "Utilities", today.minusMonths(5).withDayOfMonth(22), demoUser)
        );

        expenseRepository.saveAll(seedExpenses);
    }

    private Expense createExpense(String title, Double amount, String category, LocalDate date, User user) {
        Expense expense = new Expense();
        expense.setTitle(title);
        expense.setAmount(amount);
        expense.setCategory(category);
        expense.setDate(date);
        expense.setUser(user);
        return expense;
    }
}
