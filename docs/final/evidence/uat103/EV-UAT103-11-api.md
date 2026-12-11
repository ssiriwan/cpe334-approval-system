# EV-UAT103-11-api — Filter & reporting

| Field | Value |
| :--- | :--- |
| Case | UAT103-11 |
| Tested release | `v1.0.0-final` = `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`/api/health`) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 14:43:53–14:43:54 |
| Result | PASS (API); browser sub-steps pending |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
[14:43:53 ICT] req GET /api/requests/my?category=EQUIPMENT&status=PENDING -> 200   (fields; sum computed in satang from the listed amounts)
{"count":14,"rows":14,"allMatch":true,"sum":1704663069,"rowsNo":[{"requestNo":"REQ-20261211-0001","amount":"1600.00"},{"requestNo":"REQ-20261127-0002","amount":"1500.00"},{"requestNo":"REQ-20261127-0001","amount":"6000.00"},{"requestNo":"REQ-20261123-0005","amount":"1234567.89"},{"requestNo":"REQ-20261123-0004","amount":"10.00"},{"requestNo":"REQ-20261123-0003","amount":"2097190.01"},{"requestNo":"REQ-20261123-0002","amount":"1234567.89"},{"requestNo":"REQ-20261123-0001","amount":"1234567.89"},{"requestNo":"REQ-20261122-0013","amount":"60.00"},{"requestNo":"REQ-20261122-0009","amount":"1234567.01"},{"requestNo":"REQ-20261122-0006","amount":"250.00"},{"requestNo":"REQ-20261122-0003","amount":"250.00"},{"requestNo":"REQ-20261122-0002","amount":"10000000.00"},{"requestNo":"REQ-20261121-0001","amount":"1500.00"}]}
[14:43:54 ICT] req GET /api/requests/reports/summary?category=EQUIPMENT&status=PENDING -> 200
{"count":14,"byStatus":{"PENDING":14},"byCategory":{"EQUIPMENT":14},"amountTotal":"17046630.69"}
# 1704663069 satang = 17,046,630.69 THB = amountTotal; 14 rows = count

# clear filters
[14:43:54 ICT] req GET /api/requests/my -> 200   (fields)
{"count":23}
[14:43:54 ICT] req GET /api/requests/reports/summary -> 200
{"count":23,"byStatus":{"PENDING":15,"APPROVED":6,"REJECTED":2},"byCategory":{"EQUIPMENT":20,"SOFTWARE":1,"SUPPLIES":2},"amountTotal":"17064780.69"}
```

Pending in a browser: SummaryCard shows these numbers; filtered URL and results survive a reload; clearing filters restores the full list.
