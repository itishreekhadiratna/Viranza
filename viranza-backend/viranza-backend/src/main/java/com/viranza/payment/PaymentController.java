package com.viranza.payment;

import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.viranza.common.ApiResponse;
import com.viranza.config.JwtAuthenticationFilter.AuthenticatedUser;
import com.viranza.exception.BadRequestException;
import com.viranza.order.OrderRepository;
import com.viranza.order.PaymentStatus;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.Map;

@Slf4j
@Tag(name = "Payments", description = "Razorpay payment gateway integration")
@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
public class PaymentController {

    @Value("${razorpay.key-id}")    private String keyId;
    @Value("${razorpay.key-secret}") private String keySecret;

    private final OrderRepository orderRepository;

    /**
     * Step 1 — Create a Razorpay order for a given amount (in paise).
     * Frontend passes this order ID to the Razorpay checkout widget.
     */
    @PostMapping("/razorpay/create")
    public ResponseEntity<ApiResponse<Map<String, String>>> createOrder(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody Map<String, Object> body
    ) {
        try {
            BigDecimal amount = new BigDecimal(body.get("amount").toString());
            long amountPaise = amount.multiply(BigDecimal.valueOf(100)).longValue();

            RazorpayClient client = new RazorpayClient(keyId, keySecret);

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "vr_" + System.currentTimeMillis());

            com.razorpay.Order rzpOrder = client.orders.create(orderRequest);

            return ResponseEntity.ok(ApiResponse.ok(Map.of(
                    "orderId",  rzpOrder.get("id").toString(),
                    "amount",   rzpOrder.get("amount").toString(),
                    "currency", "INR",
                    "keyId",    keyId
            )));
        } catch (RazorpayException e) {
            log.error("Razorpay order creation failed: {}", e.getMessage());
            throw new BadRequestException("Payment gateway error: " + e.getMessage());
        }
    }

    /**
     * Step 2 — Verify the payment signature after checkout succeeds.
     * Marks the order as PAID.
     */
    @PostMapping("/razorpay/verify")
    public ResponseEntity<ApiResponse<Void>> verifyPayment(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody Map<String, String> body
    ) {
        String razorpayOrderId   = body.get("razorpay_order_id");
        String razorpayPaymentId = body.get("razorpay_payment_id");
        String razorpaySignature = body.get("razorpay_signature");
        String viranzaOrderId    = body.get("order_id");

        if (!verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature)) {
            throw new BadRequestException("Payment signature verification failed");
        }

        orderRepository.findByRazorpayOrderId(razorpayOrderId).ifPresent(order -> {
            order.setRazorpayPaymentId(razorpayPaymentId);
            order.setPaymentStatus(PaymentStatus.PAID);
            orderRepository.save(order);
        });

        return ResponseEntity.ok(ApiResponse.message("Payment verified successfully"));
    }

    /** Webhook handler — Razorpay calls this on async payment events. */
    @PostMapping("/razorpay/webhook")
    public ResponseEntity<Void> webhook(@RequestBody String payload,
                                         @RequestHeader("X-Razorpay-Signature") String signature) {
        // In production: verify webhook signature with your webhook secret,
        // then update order status based on the event type.
        log.info("Razorpay webhook received: {}", payload.substring(0, Math.min(100, payload.length())));
        return ResponseEntity.ok().build();
    }

    private boolean verifySignature(String orderId, String paymentId, String signature) {
        try {
            String payload = orderId + "|" + paymentId;
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(keySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] hash = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            String computed = HexFormat.of().formatHex(hash);
            return computed.equals(signature);
        } catch (Exception e) {
            log.error("Signature verification error: {}", e.getMessage());
            return false;
        }
    }
}
