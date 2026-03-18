# PharmaDeal Backend API

Derived from the backend code in `backend/src`. This document is intended for frontend implementation, so it reflects the actual runtime behavior, including wrapper shapes, auth rules, mixed casing in responses, and places where raw database rows are returned.

## Base

- Base path: `/v1`
- OpenAPI endpoint: `/v1/openapi`
- Auth header: `Authorization: Bearer <jwt>`
- WebSocket endpoint: `/v1/events`

## Global Response Contract

Successful HTTP responses use:

```json
{
  "data": {},
  "message": "OK"
}
```

Error responses use:

```json
{
  "error": {
    "code": "AUTH_001",
    "message": "Validation failed",
    "details": []
  }
}
```

## Global Error Behavior

- `400`: request validation failures are wrapped as `AUTH_001 / Validation failed`
- `401`: missing or invalid bearer token -> `AUTH_001 / Missing or invalid token`
- `403`: suspended account -> `AUTH_003 / Account suspended`
- `403`: role mismatch -> `AUTH_001 / Insufficient permissions`
- `402`: subscription blocked
  - no subscription -> `SUB_001`
  - expired or cancelled -> `SUB_002`
  - any other blocked billing state -> `SUB_005`
- `404`: unknown route -> `SYS_404 / Route not found`
- `500`: unhandled error -> `SYS_500 / Internal server error`

## Access Rules

- Public:
  - `GET /v1/`
  - `GET /v1/health`
  - most `POST /v1/auth/*` routes except document upload
- Authenticated any role:
  - `/v1/subscription/*`
  - `/v1/upload`
  - `/v1/utils/*`
  - `POST /v1/auth/upload-documents`
- Retailer only, and subscription must be `trial`, `active`, or `grace_period`:
  - `/v1/retailer/*`
- Distributor only, and subscription must be `trial`, `active`, or `grace_period`:
  - `/v1/distributor/*`
- Admin only:
  - `/v1/admin/*`

## Serialization Notes

- Timestamps serialize as ISO strings.
- Raw Drizzle table rows keep camelCase keys.
- Custom aliased selects use snake_case keys.
- PostgreSQL `numeric` columns commonly come back as strings when raw rows are returned.
- Several endpoints return raw DB rows directly. That means sensitive/internal fields can leak, especially on some admin and distributor profile endpoints.

## Shared Object Shapes

### Address

```json
{
  "street": "string",
  "city": "string",
  "state": "string",
  "pincode": "6-digit string"
}
```

### SanitizedAuthUser

```json
{
  "id": "uuid",
  "phone": "10-digit string",
  "role": "retailer | distributor | admin",
  "is_verified": true,
  "verification_status": "pending | approved | rejected"
}
```

### UserRow

Raw `users` table row:

```json
{
  "id": "uuid",
  "phone": "string",
  "passwordHash": "string",
  "role": "retailer | distributor | admin",
  "fullName": "string",
  "email": "string | null",
  "shopName": "string | null",
  "businessName": "string | null",
  "address": {
    "street": "string",
    "city": "string",
    "state": "string",
    "pincode": "string"
  },
  "gstNumber": "string",
  "drugLicenseNumber": "string",
  "panNumber": "string",
  "phoneVerifiedAt": "ISO string | null",
  "isVerified": true,
  "verificationStatus": "pending | approved | rejected",
  "accountStatus": "active | suspended",
  "preferredLanguage": "string",
  "fcmToken": "string | null",
  "failedLoginAttempts": 0,
  "lockedUntil": "ISO string | null",
  "createdAt": "ISO string",
  "updatedAt": "ISO string",
  "deletedAt": "ISO string | null"
}
```

### BannerRow

```json
{
  "id": "uuid",
  "title": "string",
  "imageUrl": "string",
  "clickUrl": "string | null",
  "targetAudience": "retailer | distributor | all",
  "priority": 0,
  "startsAt": "ISO string",
  "endsAt": "ISO string",
  "isActive": true,
  "createdAt": "ISO string",
  "updatedAt": "ISO string"
}
```

### CategoryRow

```json
{
  "id": "uuid",
  "name": "string",
  "slug": "string",
  "iconUrl": "string | null",
  "parentId": "uuid | null",
  "displayOrder": 0,
  "isActive": true,
  "createdAt": "ISO string",
  "updatedAt": "ISO string"
}
```

### MedicineRow

```json
{
  "id": "uuid",
  "name": "string",
  "genericName": "string",
  "manufacturer": "string",
  "categoryId": "uuid | null",
  "dosageForm": "string",
  "strength": "string | null",
  "packSizes": ["string"],
  "hsnCode": "string",
  "isScheduleH": false,
  "isScheduleH1": false,
  "isNarcotic": false,
  "isActive": true,
  "createdAt": "ISO string",
  "updatedAt": "ISO string",
  "deletedAt": "ISO string | null"
}
```

### DealRow

Raw `deals` table row:

```json
{
  "id": "uuid",
  "distributorId": "uuid",
  "medicineId": "uuid",
  "mrp": "numeric string",
  "dealPrice": "numeric string",
  "discountPct": "numeric string",
  "packSize": "string",
  "availableStock": 0,
  "minOrderQty": 1,
  "batchNumber": "string",
  "expiryDate": "ISO string",
  "dealStartDate": "ISO string",
  "dealEndDate": "ISO string",
  "description": "string | null",
  "status": "draft | active | paused | sold_out | expired",
  "viewsCount": 0,
  "clicksCount": 0,
  "conversionCount": 0,
  "createdAt": "ISO string",
  "updatedAt": "ISO string",
  "deletedAt": "ISO string | null"
}
```

### FavouriteRow

```json
{
  "id": "uuid",
  "retailerId": "uuid",
  "entityType": "deal | distributor | medicine",
  "entityId": "uuid",
  "notifyOnPriceDrop": false,
  "createdAt": "ISO string"
}
```

### NotificationRow

```json
{
  "id": "uuid",
  "userId": "uuid",
  "title": "string",
  "body": "string",
  "type": "order | deal | promo | system | price_alert",
  "data": {},
  "isRead": false,
  "createdAt": "ISO string"
}
```

### OrderRow

```json
{
  "id": "uuid",
  "retailerId": "uuid",
  "distributorId": "uuid",
  "status": "placed | confirmed | rejected | packed | shipped | delivered | cancelled | disputed",
  "paymentStatus": "string",
  "totalAmount": "numeric string",
  "deliveryPartner": "string | null",
  "trackingNumber": "string | null",
  "rejectionReason": "string | null",
  "createdAt": "ISO string",
  "updatedAt": "ISO string"
}
```

### TicketRow

```json
{
  "id": "uuid",
  "userId": "uuid | null",
  "subject": "string",
  "status": "open | assigned | resolved | closed",
  "priority": "low | medium | high | urgent",
  "createdAt": "ISO string",
  "updatedAt": "ISO string"
}
```

### TicketMessageRow

```json
{
  "id": "uuid",
  "ticketId": "uuid",
  "senderUserId": "uuid | null",
  "message": "string",
  "isInternal": false,
  "createdAt": "ISO string"
}
```

### SubscriptionRow

```json
{
  "id": "uuid",
  "userId": "uuid",
  "planId": "uuid",
  "status": "trial | active | expired | cancelled | grace_period | pending_payment",
  "trialEndsAt": "ISO string | null",
  "currentPeriodStart": "ISO string | null",
  "currentPeriodEnd": "ISO string | null",
  "isGracePeriod": false,
  "createdAt": "ISO string",
  "updatedAt": "ISO string"
}
```

## Common Pagination Shape

```json
{
  "page": 1,
  "limit": 20,
  "total": 0,
  "total_pages": 1,
  "has_next": false,
  "has_prev": false
}
```

## App

### `GET /v1/`

- Auth: no
- Response `200`

```json
{
  "data": {
    "service": "PharmaDeal API",
    "version": "1.0",
    "base_path": "/v1"
  },
  "message": "OK"
}
```

### `GET /v1/health`

- Auth: no
- Response `200`

```json
{
  "data": {
    "status": "ok",
    "ts": "ISO string"
  },
  "message": "OK"
}
```

## Auth

### `POST /v1/auth/register`

- Auth: no
- Content-Type: `application/json`
- Body

```json
{
  "phone": "9876543210",
  "password": "Strong@123",
  "full_name": "string",
  "role": "retailer | distributor",
  "email": "optional@email.com",
  "shop_name": "required for retailer",
  "business_name": "required for distributor",
  "address": {
    "street": "string",
    "city": "string",
    "state": "string",
    "pincode": "6-digit string"
  },
  "gst_number": "15-char string",
  "drug_license_number": "string",
  "pan_number": "10-char string"
}
```

- Response `201`

```json
{
  "data": {
    "user": {
      "id": "uuid",
      "phone": "9876543210",
      "role": "retailer",
      "is_verified": false,
      "verification_status": "pending"
    }
  },
  "message": "OTP sent to phone"
}
```

- Errors:
  - `409 AUTH_001`: phone already registered
  - `400 AUTH_001`: missing `shop_name` for retailer
  - `400 AUTH_001`: missing `business_name` for distributor

### `POST /v1/auth/send-otp`

- Body

```json
{
  "phone": "9876543210",
  "purpose": "registration | login | password_reset"
}
```

- Response `200`

```json
{
  "data": {
    "expires_in": 300,
    "debug_otp": "123456"
  },
  "message": "OTP sent"
}
```

- Notes:
  - `debug_otp` is only present outside production.
  - for `login` and `password_reset`, the phone must already exist.

### `POST /v1/auth/verify-otp`

- Body

```json
{
  "phone": "9876543210",
  "otp": "123456",
  "purpose": "registration | login | password_reset"
}
```

- Response `200`

```json
{
  "data": {
    "token": "jwt",
    "user": {
      "id": "uuid",
      "phone": "9876543210",
      "role": "retailer",
      "is_verified": false,
      "verification_status": "pending"
    }
  },
  "message": "OTP verified"
}
```

- Errors:
  - `400 AUTH_002`: OTP expired
  - `400 AUTH_001`: invalid OTP
  - `404 AUTH_001`: user not found

### `POST /v1/auth/login`

- Body

```json
{
  "phone": "9876543210",
  "password": "Strong@123",
  "fcm_token": "optional"
}
```

- Response `200`

```json
{
  "data": {
    "token": "jwt",
    "user": {
      "id": "uuid",
      "phone": "9876543210",
      "role": "retailer",
      "is_verified": false,
      "verification_status": "pending"
    }
  },
  "message": "Login successful"
}
```

- Errors:
  - `401 AUTH_001`: invalid credentials
  - `403 AUTH_003`: suspended account
  - `429 AUTH_005`: too many login attempts

### `POST /v1/auth/refresh-token`

- Body

```json
{
  "refresh_token": "string"
}
```

- Response: always fails currently

```json
{
  "error": {
    "code": "AUTH_001",
    "message": "Refresh flow disabled"
  }
}
```

### `POST /v1/auth/logout`

- Body

```json
{
  "refresh_token": "string"
}
```

- Response `200`

```json
{
  "data": {},
  "message": "Logged out successfully"
}
```

### `POST /v1/auth/forgot-password`

- Body

```json
{
  "phone": "9876543210"
}
```

- Response `200`

```json
{
  "data": {
    "expires_in": 300,
    "debug_otp": "123456"
  },
  "message": "OTP sent"
}
```

### `POST /v1/auth/reset-password`

- Body

```json
{
  "phone": "9876543210",
  "otp": "123456",
  "new_password": "Strong@123"
}
```

- Response `200`

```json
{
  "data": {},
  "message": "Password reset successful"
}
```

- Errors:
  - `400 AUTH_002`: OTP expired
  - `400 AUTH_001`: invalid OTP
  - `404 AUTH_001`: user not found

### `POST /v1/auth/upload-documents`

- Auth: bearer token
- Content-Type: `multipart/form-data`
- Body
  - `drug_license_doc`: pdf/jpeg/png, max 5 MB
  - `gst_certificate`: pdf/jpeg/png, max 5 MB
  - `profile_photo`: optional jpeg/png, max 5 MB

- Response `200`

```json
{
  "data": {},
  "message": "Documents uploaded, verification pending"
}
```

## Subscription

### `GET /v1/subscription/status`

- Auth: bearer token
- Response `200`

```json
{
  "data": {
    "plan": {
      "id": "uuid",
      "name": "string",
      "price_per_month": 999,
      "role": "retailer | distributor"
    },
    "status": "trial | active | expired | cancelled | grace_period | pending_payment",
    "trial_ends_at": "ISO string",
    "current_period_start": "ISO string",
    "current_period_end": "ISO string",
    "days_remaining": 30,
    "is_grace_period": false
  },
  "message": "OK"
}
```

- Error `402 SUB_001`

```json
{
  "error": {
    "code": "SUB_001",
    "message": "No active subscription",
    "details": {
      "renew_url": "/subscription/subscribe"
    }
  }
}
```

### `GET /v1/subscription/plans`

- Response `200`

```json
{
  "data": {
    "plans": [
      {
        "id": "uuid",
        "name": "string",
        "role": "retailer | distributor",
        "price_per_month": 999,
        "billing_cycle": "monthly",
        "features": ["string"],
        "is_active": true
      }
    ]
  },
  "message": "OK"
}
```

- Note: admin users receive `plans: []`.

### `POST /v1/subscription/subscribe`

- Body

```json
{
  "plan_id": "uuid",
  "payment_method": "online"
}
```

- Response `200`

```json
{
  "data": {
    "payment_link": "https://pay.pharmadeal.in/checkout?user_id=...&plan_id=...&amount=999.00&reason=subscribe",
    "subscription": {
      "id": "uuid",
      "plan": "string",
      "status": "active",
      "period_start": "ISO string",
      "period_end": "ISO string"
    }
  },
  "message": "OK"
}
```

- Errors:
  - `404 SUB_004`: plan missing or inactive
  - `403 AUTH_001`: plan role does not match user role

### `POST /v1/subscription/renew`

- Body

```json
{
  "plan_id": "optional uuid",
  "payment_method": "online"
}
```

- Response is the same shape as subscribe, but payment link reason is `renew`.
- Errors:
  - `400 SUB_004`: no current plan and no `plan_id`
  - `404 SUB_004`: plan missing or inactive
  - `403 AUTH_001`: plan role mismatch

### `GET /v1/subscription/history`

- Response `200`

```json
{
  "data": {
    "items": [
      {
        "id": "uuid",
        "action": "string",
        "plan_id": "uuid",
        "status": "string",
        "note": "string",
        "created_at": "ISO string"
      }
    ]
  },
  "message": "OK"
}
```

## Shared

These routes are authenticated even though they are not namespaced under `/auth`, `/retailer`, `/distributor`, or `/admin`.

### `POST /v1/upload`

- Auth: bearer token
- Content-Type: `multipart/form-data`
- Body
  - `file`: file, max 10 MB at validator level
  - `type`: `image | document | invoice`

- Runtime file rules:
  - `document`: max 10 MB, allowed `application/pdf`, `image/jpeg`, `image/png`
  - `image` or `invoice`: max 5 MB, allowed `image/jpeg`, `image/png`

- Response `201`

```json
{
  "data": {
    "url": "/uploads/<type>/<generated-file>",
    "filename": "original name.ext",
    "size": 12345,
    "mime_type": "image/png"
  },
  "message": "File uploaded"
}
```

- Errors:
  - `400 UPLOAD_001`: file too large
  - `400 UPLOAD_002`: invalid file type

### `GET /v1/utils/pincode/:pincode`

- Path: `pincode` must be 6 digits
- Response `200`

```json
{
  "data": {
    "pincode": "400001",
    "city": "Mumbai",
    "state": "Maharashtra",
    "areas": ["Fort", "Ballard Estate"]
  },
  "message": "OK"
}
```

- Unknown pincodes return `city: "Unknown", state: "Unknown", areas: []`.

### `GET /v1/utils/verify-gst/:gstin`

- Response `200`

```json
{
  "data": {
    "gstin": "string",
    "is_valid": true,
    "business_name": null,
    "status": "unknown"
  },
  "message": "OK"
}
```

### `GET /v1/utils/medicines/autocomplete?q=...`

- Query:
  - `q`: min 2 chars for actual search

- Response `200`

```json
{
  "data": {
    "query": "par",
    "items": [
      {
        "id": "uuid",
        "name": "Paracetamol",
        "generic_name": "Acetaminophen"
      }
    ]
  },
  "message": "OK"
}
```

### `GET /v1/utils/config`

- Response `200`

```json
{
  "data": {
    "maintenance_mode": false,
    "features": {
      "realtime_orders": true,
      "price_drop_alerts": true,
      "subscription_banners": true
    }
  },
  "message": "OK"
}
```

## Retailer

All retailer endpoints require retailer role plus allowed subscription access.

### `GET /v1/retailer/home/banners`

- Response: `data.banners: BannerRow[]`

### `GET /v1/retailer/home/top-deals`

- Query:
  - `page`
  - `limit`
  - `category_id`
  - `min_discount`

- Response `200`

```json
{
  "data": {
    "items": [
      {
        "id": "uuid",
        "medicine_id": "uuid",
        "medicine_name": "string",
        "deal_price": "numeric string",
        "mrp": "numeric string",
        "discount_pct": "numeric string",
        "available_stock": 10
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 0,
      "total_pages": 1,
      "has_next": false,
      "has_prev": false
    },
    "filters": {
      "page": "1",
      "limit": "20"
    }
  },
  "message": "OK"
}
```

### `GET /v1/retailer/home/bought-from`

- Response

```json
{
  "data": {
    "distributors": [
      {
        "distributor_id": "uuid",
        "distributor_name": "string | null",
        "total_orders": 0
      }
    ]
  },
  "message": "OK"
}
```

### `GET /v1/retailer/home/recently-viewed`

- Response

```json
{
  "data": {
    "items": [
      {
        "viewed_at": "ISO string",
        "deal_id": "uuid",
        "medicine_name": "string",
        "deal_price": "numeric string"
      }
    ]
  },
  "message": "OK"
}
```

### `GET /v1/retailer/home/categories`

- Response: `data.categories: CategoryRow[]`

### `GET /v1/retailer/search`

- Query:
  - `q` required, min 2 chars
  - `category_id`
  - `brand`
  - `min_discount`
  - `max_price`
  - `min_price`
  - `distributor_id`
  - `in_stock` (`true|false`, default true)

- Response

```json
{
  "data": {
    "results": [
      {
        "deal_id": "uuid",
        "medicine_id": "uuid",
        "distributor_id": "uuid",
        "medicine_name": "string",
        "generic_name": "string",
        "manufacturer": "string",
        "deal_price": "numeric string",
        "mrp": "numeric string",
        "discount_pct": "numeric string",
        "available_stock": 10,
        "pack_size": "string"
      }
    ],
    "query": {
      "q": "para"
    }
  },
  "message": "OK"
}
```

- Error `400 AUTH_001`: search query must be at least 2 characters

### `GET /v1/retailer/search/suggestions?q=...`

- Response

```json
{
  "data": {
    "suggestions": [
      {
        "id": "uuid",
        "name": "string"
      }
    ],
    "query": "para"
  },
  "message": "OK"
}
```

### `GET /v1/retailer/deals/:dealId`

- Response

```json
{
  "data": {
    "deal": {},
    "medicine": {},
    "similar_deals": [
      {
        "id": "uuid",
        "deal_price": "numeric string",
        "discount_pct": "numeric string"
      }
    ]
  },
  "message": "OK"
}
```

- `deal` is a raw `DealRow`
- `medicine` is a raw `MedicineRow`
- Error `404 DEAL_001`: deal not found or expired

### `GET /v1/retailer/distributors/:id`

- Response

```json
{
  "data": {
    "distributor": {
      "id": "uuid",
      "full_name": "string",
      "business_name": "string | null",
      "address": {},
      "active_deals": [
        {
          "id": "uuid",
          "deal_price": "numeric string",
          "discount_pct": "numeric string",
          "status": "active"
        }
      ]
    }
  },
  "message": "OK"
}
```

### `GET /v1/retailer/favourites`

- Response: `data.items: FavouriteRow[]`

### `POST /v1/retailer/favourites`

- Body

```json
{
  "entity_type": "deal | distributor | medicine",
  "entity_id": "uuid",
  "notify_on_price_drop": false
}
```

- Response `201`

```json
{
  "data": {
    "favourite": {}
  },
  "message": "Favourite added"
}
```

- `favourite` is a raw `FavouriteRow`
- Error `409 AUTH_001`: already exists

### `DELETE /v1/retailer/favourites/:id`

- Response

```json
{
  "data": {},
  "message": "Favourite removed"
}
```

- Note: returns success even if the favourite did not exist.

### `GET /v1/retailer/profile`

- Response

```json
{
  "data": {
    "profile": {
      "id": "uuid",
      "full_name": "string",
      "email": "string | null",
      "phone": "string",
      "shop_name": "string | null",
      "address": {},
      "verification_status": "pending | approved | rejected",
      "preferred_language": "string"
    }
  },
  "message": "OK"
}
```

### `PUT /v1/retailer/profile`

- Body

```json
{
  "full_name": "optional",
  "email": "optional@email.com",
  "shop_name": "optional",
  "preferred_language": "optional",
  "address": {
    "street": "string",
    "city": "string",
    "state": "string",
    "pincode": "6 digits"
  }
}
```

- Response

```json
{
  "data": {
    "profile": {}
  },
  "message": "Profile updated"
}
```

- `profile` is a raw `UserRow`

### `GET /v1/retailer/notifications`

- Query:
  - `is_read=true|false` optional

- Response: `data.items: NotificationRow[]`

### `PUT /v1/retailer/notifications/:id/read`

- Response

```json
{
  "data": {
    "id": "uuid",
    "is_read": true
  },
  "message": "Notification marked as read"
}
```

### `PUT /v1/retailer/notifications/read-all`

- Response

```json
{
  "data": {},
  "message": "All notifications marked as read"
}
```

## Distributor

All distributor endpoints require distributor role plus allowed subscription access.

### `GET /v1/distributor/home/banners`

- Response

```json
{
  "data": {
    "banners": []
  },
  "message": "OK"
}
```

### `GET /v1/distributor/home/frequent-buyers`

- Response

```json
{
  "data": {
    "buyers": [
      {
        "retailer_id": "uuid",
        "retailer_name": "string",
        "total_orders": 0
      }
    ]
  },
  "message": "OK"
}
```

### `GET /v1/distributor/home/stats`

- Response

```json
{
  "data": {
    "today_orders": 0,
    "pending_orders": 0,
    "revenue_this_month": 0,
    "active_deals": 0,
    "top_selling_product": null
  },
  "message": "OK"
}
```

### `POST /v1/distributor/deals`

- Body

```json
{
  "medicine_id": "uuid",
  "mrp": 100,
  "deal_price": 80,
  "pack_size": "string",
  "available_stock": 100,
  "min_order_qty": 1,
  "batch_number": "string",
  "expiry_date": "ISO string",
  "deal_start_date": "ISO string",
  "deal_end_date": "ISO string",
  "description": "optional",
  "delivery_pincodes": ["400001", "110001"]
}
```

- Response `201`

```json
{
  "data": {
    "deal": {}
  },
  "message": "Deal created"
}
```

- `deal` is a raw `DealRow`
- Errors:
  - `422 DEAL_002`: `deal_price >= mrp`
  - `422 DEAL_002`: `expiry_date` is less than 6 months away
  - `422 DEAL_002`: `deal_end_date <= deal_start_date`
  - `404 DEAL_001`: medicine not found

### `GET /v1/distributor/deals`

- Query:
  - `page`
  - `limit`
  - `status`
  - `search` matches `batchNumber`

- Response: `data.items: DealRow[]`, plus `pagination`, plus raw `filters`

### `GET /v1/distributor/deals/:dealId`

- Response

```json
{
  "data": {
    "deal": {},
    "metrics": {
      "views": 0,
      "clicks": 0,
      "conversion": 0
    }
  },
  "message": "OK"
}
```

### `PUT /v1/distributor/deals/:dealId`

- Body

```json
{
  "deal_price": 75,
  "available_stock": 50,
  "deal_end_date": "ISO string",
  "status": "active | paused",
  "description": "optional"
}
```

- Response

```json
{
  "data": {
    "deal": {}
  },
  "message": "Deal updated"
}
```

- `deal` is a raw `DealRow`
- Error `422 DEAL_002`: updated price must stay below current MRP

### `DELETE /v1/distributor/deals/:dealId`

- Response

```json
{
  "data": {},
  "message": "Deal removed"
}
```

- Note: this soft-expires the deal. It does not 404 if nothing matched.

### `POST /v1/distributor/deals/bulk-upload`

- Content-Type: `multipart/form-data`
- Body
  - `file`: CSV up to 10 MB

- Required CSV headers:
  - `medicine_id`
  - `mrp`
  - `deal_price`
  - `pack_size`
  - `available_stock`
  - `min_order_qty`
  - `batch_number`
  - `expiry_date`
  - `deal_start_date`
  - `deal_end_date`
  - `delivery_pincodes`

- Response

```json
{
  "data": {
    "created_count": 1,
    "created_ids": ["uuid"]
  },
  "message": "Bulk upload completed"
}
```

### `GET /v1/distributor/orders`

- Query:
  - `page`
  - `limit`
  - `status`
  - `payment_status`
  - `min_amount`
  - `max_amount`

- Response

```json
{
  "data": {
    "items": [
      {
        "id": "uuid",
        "retailer_id": "uuid",
        "status": "placed",
        "payment_status": "pending",
        "total_amount": "numeric string",
        "created_at": "ISO string"
      }
    ],
    "pagination": {},
    "filters": {}
  },
  "message": "OK"
}
```

### `GET /v1/distributor/orders/:orderId`

- Response

```json
{
  "data": {
    "order": {}
  },
  "message": "OK"
}
```

- `order` is a raw `OrderRow`

### `PUT /v1/distributor/orders/:orderId/confirm`

- Response

```json
{
  "data": {
    "id": "uuid",
    "status": "confirmed"
  },
  "message": "Order confirmed"
}
```

### `PUT /v1/distributor/orders/:orderId/reject`

- Body

```json
{
  "reason": "string"
}
```

- Response

```json
{
  "data": {
    "id": "uuid",
    "status": "rejected"
  },
  "message": "Order rejected"
}
```

### `PUT /v1/distributor/orders/:orderId/pack`

- Response

```json
{
  "data": {
    "id": "uuid",
    "status": "packed"
  },
  "message": "Order packed"
}
```

### `PUT /v1/distributor/orders/:orderId/ship`

- Body is optional:

```json
{
  "delivery_partner": "optional",
  "tracking_number": "optional"
}
```

- Response

```json
{
  "data": {
    "id": "uuid",
    "status": "shipped",
    "shipment": {
      "delivery_partner": "string",
      "tracking_number": "string"
    }
  },
  "message": "Order shipped"
}
```

### `PUT /v1/distributor/orders/:orderId/deliver`

- Response

```json
{
  "data": {
    "id": "uuid",
    "status": "delivered"
  },
  "message": "Order delivered"
}
```

### `GET /v1/distributor/orders/:orderId/invoice`

- Response

```json
{
  "data": {
    "order_id": "uuid",
    "invoice_url": "/invoices/<orderId>.pdf"
  },
  "message": "OK"
}
```

### `GET /v1/distributor/inventory`

- Response: `data.items: DealRow[]`

### `PUT /v1/distributor/inventory/:dealId/stock`

- Body

```json
{
  "available_stock": 0
}
```

- Response

```json
{
  "data": {
    "deal": {}
  },
  "message": "Stock updated"
}
```

### `GET /v1/distributor/inventory/alerts`

- Response

```json
{
  "data": {
    "items": [],
    "threshold": 10
  },
  "message": "OK"
}
```

### `GET /v1/distributor/analytics/overview`

- Response

```json
{
  "data": {
    "overview": {
      "total_orders": 0,
      "revenue": 0
    },
    "filters": {}
  },
  "message": "OK"
}
```

### `GET /v1/distributor/analytics/products`

- Response

```json
{
  "data": {
    "products": [
      {
        "medicine_id": "uuid",
        "active_deals": 0,
        "stock_total": 0
      }
    ],
    "filters": {}
  },
  "message": "OK"
}
```

### `GET /v1/distributor/analytics/buyers`

- Response

```json
{
  "data": {
    "buyers": [
      {
        "retailer_id": "uuid",
        "retailer_name": "string",
        "total_orders": 0,
        "total_value": 0
      }
    ],
    "filters": {}
  },
  "message": "OK"
}
```

### `GET /v1/distributor/profile`

- Response

```json
{
  "data": {
    "profile": {}
  },
  "message": "OK"
}
```

- `profile` is the raw authenticated `UserRow`

### `PUT /v1/distributor/profile`

- Body

```json
{
  "full_name": "optional",
  "email": "optional@email.com",
  "business_name": "optional",
  "address": {
    "street": "string",
    "city": "string",
    "state": "string",
    "pincode": "6 digits"
  }
}
```

- Response: `data.profile` is raw `UserRow`

### `PUT /v1/distributor/profile/bank`

- Body

```json
{
  "account_number": "string",
  "ifsc": "string",
  "account_name": "string",
  "otp": "6-digit string"
}
```

- Response

```json
{
  "data": {
    "bank": {
      "account_number": "string",
      "ifsc": "string",
      "account_name": "string"
    }
  },
  "message": "Bank details updated"
}
```

### `POST /v1/distributor/team/invite`

- Body

```json
{
  "email": "optional@email.com",
  "permissions": ["string"]
}
```

- Response

```json
{
  "data": {
    "invite": {
      "email": "string",
      "permissions": ["string"]
    }
  },
  "message": "Invitation sent"
}
```

## Admin

All admin endpoints require admin role.

### `GET /v1/admin/users`

- Query:
  - `page`
  - `limit`
  - `role`
  - `status`
    - account status: `active | suspended`
    - verification status: `pending | approved | rejected`
  - `search`

- Response

```json
{
  "data": {
    "items": [
      {
        "id": "uuid",
        "role": "retailer",
        "full_name": "string",
        "phone": "string",
        "email": "string | null",
        "status": "active | suspended",
        "verification_status": "pending | approved | rejected"
      }
    ],
    "pagination": {},
    "filters": {}
  },
  "message": "OK"
}
```

### `GET /v1/admin/users/:userId`

- Response

```json
{
  "data": {
    "user": {},
    "activity": []
  },
  "message": "OK"
}
```

- `user` is raw `UserRow`
- `activity` is actually the latest `NotificationRow[]`, not uploaded documents

### `PUT /v1/admin/users/:userId/verify`

- Body

```json
{
  "action": "approve | reject",
  "rejection_reason": "optional"
}
```

- Response

```json
{
  "data": {
    "user_id": "uuid",
    "verification_status": "approved | rejected"
  },
  "message": "Verification updated"
}
```

### `PUT /v1/admin/users/:userId/suspend`

- Response

```json
{
  "data": {
    "user_id": "uuid",
    "status": "suspended"
  },
  "message": "User suspended"
}
```

### `PUT /v1/admin/users/:userId/activate`

- Response: same shape, status becomes `active`

### `GET /v1/admin/verification-queue`

- Response: `data.items: UserRow[]`

### `GET /v1/admin/banners`

- Response: `data.items: BannerRow[]`

### `POST /v1/admin/banners`

- Body

```json
{
  "title": "string",
  "image_url": "absolute URL",
  "click_url": "optional absolute URL",
  "target_audience": "retailer | distributor | all",
  "priority": 0,
  "starts_at": "ISO string",
  "ends_at": "ISO string",
  "is_active": true
}
```

- Response `201`: `data.banner` is raw `BannerRow`

### `PUT /v1/admin/banners/:id`

- Body: same keys, all optional
- Response: `data.banner` is raw `BannerRow`

### `DELETE /v1/admin/banners/:id`

- Response

```json
{
  "data": {},
  "message": "Banner removed"
}
```

### `POST /v1/admin/notifications/send`

- Body

```json
{
  "title": "string",
  "body": "string",
  "audience": "all | retailer | distributor | <userId>",
  "type": "order | deal | promo | system | price_alert",
  "data": {}
}
```

- Response

```json
{
  "data": {
    "campaign_id": "uuid",
    "payload": {}
  },
  "message": "Notification queued"
}
```

### `GET /v1/admin/notifications/campaigns`

- Response

```json
{
  "data": {
    "campaigns": []
  },
  "message": "OK"
}
```

- Note: this returns rows from `notifications`, not `notification_campaigns`.

### `GET /v1/admin/medicines`

- Query:
  - `search`

- Response: `data.items: MedicineRow[]`, `data.filters: query`

### `POST /v1/admin/medicines`

- Body

```json
{
  "name": "string",
  "generic_name": "string",
  "manufacturer": "string",
  "category_id": "uuid",
  "dosage_form": "string",
  "strength": "optional",
  "pack_sizes": ["string"],
  "hsn_code": "string",
  "is_schedule_h": false,
  "is_schedule_h1": false,
  "is_narcotic": false
}
```

- Response `201`: `data.medicine` is raw `MedicineRow`

### `PUT /v1/admin/medicines/:id`

- Body: same keys, all optional in practice
- Response: `data.medicine` is raw `MedicineRow`

### `DELETE /v1/admin/medicines/:id`

- Response

```json
{
  "data": {
    "medicine_id": "uuid"
  },
  "message": "Medicine deleted"
}
```

### `POST /v1/admin/medicines/bulk-import`

- Content-Type: `multipart/form-data`
- Body
  - `file`: CSV up to 10 MB

- Required CSV headers:
  - `name`
  - `generic_name`
  - `manufacturer`
  - `category_id`
  - `dosage_form`
  - `pack_sizes`
  - `hsn_code`

- Response

```json
{
  "data": {
    "imported_count": 1
  },
  "message": "Bulk import completed"
}
```

### `GET /v1/admin/categories`

- Response: `data.items: CategoryRow[]`

### `POST /v1/admin/categories`

- Body

```json
{
  "name": "string",
  "slug": "string",
  "icon_url": "optional absolute URL",
  "parent_id": "optional uuid",
  "display_order": 0,
  "is_active": true
}
```

- Response `201`: `data.category` is raw `CategoryRow`

### `PUT /v1/admin/categories/:id`

- Body: same keys, optional
- Response: `data.category` is raw `CategoryRow`

### `GET /v1/admin/orders`

- Response: `data.items: OrderRow[]`, `data.filters: query`

### `GET /v1/admin/orders/:orderId`

- Response
  - `data.order`: raw `OrderRow`
  - `data.order.audit_trail`: `orderStatusHistory` rows in descending `createdAt` order

### `PUT /v1/admin/orders/:orderId/resolve-dispute`

- Body

```json
{
  "resolution": "refund | replacement | closed",
  "admin_notes": "string",
  "refund_amount": 0
}
```

- Response

```json
{
  "data": {
    "order_id": "uuid",
    "resolution": {}
  },
  "message": "Dispute resolved"
}
```

### `POST /v1/admin/orders/:orderId/refund`

- Body

```json
{
  "amount": 0,
  "reason": "optional"
}
```

- Response

```json
{
  "data": {
    "order_id": "uuid",
    "refund": {}
  },
  "message": "Refund initiated"
}
```

### `GET /v1/admin/deals`

- Response: `data.items: DealRow[]`, `data.filters: query`

### `PUT /v1/admin/deals/:dealId/flag`

- Body

```json
{
  "reason": "string",
  "policy_code": "optional"
}
```

- Response

```json
{
  "data": {
    "deal_id": "uuid",
    "flag": {}
  },
  "message": "Deal flagged"
}
```

### `DELETE /v1/admin/deals/:dealId`

- Response

```json
{
  "data": {
    "deal_id": "uuid"
  },
  "message": "Deal removed"
}
```

### `GET /v1/admin/analytics/dashboard`

- Response

```json
{
  "data": {
    "analytics": {
      "users": 0,
      "orders": 0,
      "deals": 0,
      "gmv": 0
    },
    "filters": {}
  },
  "message": "OK"
}
```

### `GET /v1/admin/analytics/users`

- Response

```json
{
  "data": {
    "analytics": [
      {
        "role": "retailer",
        "total": 0
      }
    ],
    "filters": {}
  },
  "message": "OK"
}
```

### `GET /v1/admin/analytics/orders`

- Response

```json
{
  "data": {
    "analytics": [
      {
        "status": "placed",
        "total": 0,
        "value": 0
      }
    ],
    "filters": {}
  },
  "message": "OK"
}
```

### `GET /v1/admin/analytics/products`

- Response

```json
{
  "data": {
    "analytics": [
      {
        "medicine_id": "uuid",
        "total_deals": 0
      }
    ],
    "filters": {}
  },
  "message": "OK"
}
```

### `GET /v1/admin/analytics/distributors`

- Response

```json
{
  "data": {
    "analytics": [
      {
        "distributor_id": "uuid",
        "distributor_name": "string | null",
        "active_deals": 0
      }
    ],
    "filters": {}
  },
  "message": "OK"
}
```

### `GET /v1/admin/analytics/revenue`

- Response

```json
{
  "data": {
    "analytics": {
      "total_revenue": 0,
      "paid_orders": 0,
      "pending_orders": 0
    },
    "filters": {}
  },
  "message": "OK"
}
```

### `GET /v1/admin/reports/gst`

- Response

```json
{
  "data": {
    "report": {
      "total_taxable_value": 0,
      "total_orders": 0
    },
    "filters": {}
  },
  "message": "OK"
}
```

### `GET /v1/admin/reports/compliance`

- Response

```json
{
  "data": {
    "report": [
      {
        "user_id": "uuid",
        "full_name": "string",
        "verification_status": "pending | approved | rejected",
        "updated_at": "ISO string"
      }
    ],
    "filters": {}
  },
  "message": "OK"
}
```

### `GET /v1/admin/tickets`

- Response: `data.items: TicketRow[]`, `data.filters: query`

### `GET /v1/admin/tickets/:ticketId`

- Response
  - `data.ticket`: raw `TicketRow`
  - `data.ticket.messages`: `TicketMessageRow[]`

### `PUT /v1/admin/tickets/:ticketId/assign`

- Body

```json
{
  "admin_user_id": "uuid"
}
```

- Response

```json
{
  "data": {
    "ticket_id": "uuid",
    "assignee": {
      "admin_user_id": "uuid"
    }
  },
  "message": "Ticket assigned"
}
```

### `PUT /v1/admin/tickets/:ticketId/resolve`

- Response

```json
{
  "data": {
    "ticket_id": "uuid",
    "status": "resolved"
  },
  "message": "Ticket resolved"
}
```

### `POST /v1/admin/tickets/:ticketId/reply`

- Body

```json
{
  "message": "string",
  "is_internal": false
}
```

- Response

```json
{
  "data": {
    "ticket_id": "uuid",
    "reply": {}
  },
  "message": "Reply sent"
}
```

### `GET /v1/admin/subscriptions/plans`

- Response

```json
{
  "data": {
    "items": [
      {
        "id": "uuid",
        "name": "string",
        "role": "retailer | distributor",
        "price_per_month": 999,
        "billing_cycle": "monthly",
        "features": ["string"],
        "is_active": true
      }
    ]
  },
  "message": "OK"
}
```

### `POST /v1/admin/subscriptions/plans`

- Body

```json
{
  "name": "string",
  "role": "retailer | distributor",
  "price_per_month": 999,
  "billing_cycle": "monthly",
  "features": ["string"],
  "is_active": true
}
```

- Response `201`

```json
{
  "data": {
    "plan_id": "uuid"
  },
  "message": "Plan created"
}
```

### `PUT /v1/admin/subscriptions/plans/:planId`

- Body

```json
{
  "name": "optional",
  "price_per_month": 999,
  "is_active": true
}
```

- Response

```json
{
  "data": {
    "plan": {
      "id": "uuid",
      "name": "string",
      "role": "retailer | distributor",
      "pricePerMonth": 999,
      "billingCycle": "monthly",
      "features": ["string"],
      "isActive": true,
      "createdAt": "ISO string",
      "updatedAt": "ISO string"
    }
  },
  "message": "Plan updated"
}
```

- Note: this one returns camelCase `pricePerMonth`, not `price_per_month`.

### `DELETE /v1/admin/subscriptions/plans/:planId`

- Response

```json
{
  "data": {},
  "message": "Plan deactivated"
}
```

### `GET /v1/admin/subscriptions`

- Response

```json
{
  "data": {
    "items": [
      {
        "id": "uuid",
        "user_id": "uuid",
        "plan_id": "uuid",
        "status": "trial | active | expired | cancelled | grace_period | pending_payment",
        "current_period_start": "ISO string | null",
        "current_period_end": "ISO string | null"
      }
    ],
    "summary": {
      "total": 0,
      "active_count": 0,
      "trial_count": 0,
      "expired_count": 0,
      "mrr": 0
    },
    "filters": {}
  },
  "message": "OK"
}
```

### `GET /v1/admin/subscriptions/:userId`

- Response

```json
{
  "data": {
    "user_id": "uuid",
    "history": []
  },
  "message": "OK"
}
```

- `history` is raw `subscriptionEvents` rows

### `POST /v1/admin/subscriptions/:userId/grant`

- Body

```json
{
  "plan_id": "uuid",
  "days": 30,
  "reason": "string"
}
```

- Response

```json
{
  "data": {
    "user_id": "uuid",
    "grant": {}
  },
  "message": "Subscription granted"
}
```

### `POST /v1/admin/subscriptions/:userId/cancel`

- Response

```json
{
  "data": {
    "user_id": "uuid",
    "status": "cancelled"
  },
  "message": "Subscription cancelled"
}
```

- Note: this route does not fail if the user had no active subscription row.

## WebSocket

### `WS /v1/events`

- Auth:
  - `Authorization: Bearer <jwt>` header, or
  - query param `?token=<jwt>`

- Connection rejection message:

```json
{
  "error": "Unauthorized"
}
```

- First successful message:

```json
{
  "event": "connected",
  "role": "retailer | distributor | admin"
}
```

- Subsequent event payload shape:

```json
{
  "event": "order.confirmed",
  "payload": {},
  "timestamp": "ISO string"
}
```

- Possible event names:
  - `order.placed`
  - `order.confirmed`
  - `order.rejected`
  - `order.shipped`
  - `order.delivered`
  - `deal.price_drop`
  - `deal.expiring_soon`
  - `stock.low`
  - `verification.approved`
  - `verification.rejected`
  - `payment.received`
  - `payment.failed`
  - `subscription.activated`
  - `subscription.expiring`
  - `subscription.expired`

## Frontend Gotchas

- Response casing is inconsistent by route. Do not assume either snake_case or camelCase globally.
- Raw row endpoints often expose numeric money fields as strings.
- Retailer and distributor modules are blocked by subscription state before handler code runs.
- `POST /v1/auth/refresh-token` is defined but intentionally disabled.
- `GET /v1/admin/notifications/campaigns` does not return campaigns; it returns notification rows.
- `GET /v1/admin/users/:userId` returns notifications as `activity`, not uploaded documents.
- `GET /v1/distributor/profile` and several admin endpoints expose raw user rows including internal fields.
