BACKGROUND INFORMATION 

# **1\. Custody Core Solution (Back Office)**

## 1.0. PARTIES AND THEIR RESPONSIBILITIES

### 1.0.1.PART 1 — WHO ARE THE PARTIES? (Very simple definitions)

1\. CLIENT

The investor — the person or institution who OWNS the money and the securities.

Examples:

* A high-net-worth individual  
* A pension fund  
* A corporate company  
* A government agency

A client wants to **buy or sell** securities.

---

2\. BROKER

The middleman who has a license to **execute trades on the Exchange**.

* Brokers trade on **NGX (Nigerian Exchange)** for equities  
* Or trade through FMDQ/FMIS for fixed income

**Clients cannot trade directly on an exchange.**  
 Only brokers can.

---

3\. CUSTODIAN (like FSDH Custody)

Custodian \= the bank that **holds the client’s assets safely**, manages cash & securities, and handles settlement.

Think of custodian as:

The bank that keeps your assets.

But it does NOT execute your trade.

The custodian receives instructions from the broker and ensures:

* You have enough cash  
* Your assets are protected  
* Settlement happens correctly  
* Corporate actions, reporting, compliance, etc.

---

4\. CSD (Central Securities Depository) — e.g., CSCS

The CSD is where the **actual securities are registered** and where **settlement occurs**.

In Nigeria:

* **CSCS** for NGX  
* **CBN SCRIPLESS SYSTEM, FMDQ, FMIS** for bonds/money market

The CSD sits **between custodians** to ensure:

* Securities move from seller → buyer  
* Cash moves from buyer → seller (through settlement banks)

---

### 1.0.2. WHAT IS THE FIRST STEP?

✔ The FIRST action in the life of a trade is:

**Client tells their BROKER to buy or sell.**

This is the **instruction**.

This instruction is NOT sent to the custodian first.

---

❗️ CONFUSION POINT CLEARED

You asked:

I thought the client initiates trade on the custodian’s client portal?  
 Can’t a client create a trade instruction there?

SHORT ANSWER:

In most markets (including Nigeria), **custodian portals are NOT used to initiate trades.**

They are used for:

* Viewing your portfolio  
* Viewing statements  
* Approving settlements  
* Corporate action elections  
* Reporting

**BUT NOT for entering trades.**  
 This is the broker’s job.

---

💡 Why can’t custodians accept trade instructions?

Because in regulated markets:

* **Only licensed brokers** are allowed to send orders to the exchange.  
* Custodians cannot execute trades.  
* CSDs do NOT receive orders — only settlement instructions **after the trade is executed**.

---

### 1.0.3. WHERE IS A TRADE INITIATED AND EXECUTED?

✔ Initiated: with the BROKER

✔ Executed: on the EXCHANGE (NGX, FMDQ, etc.)

YOUR CLIENT PORTAL ≠ EXCHANGE  
 BROKER PORTAL \= ORDER ENTRY → EXCHANGE → TRADE EXECUTION

Custodian portal ≠ trading system.  
 Custodian portal \= post-trade system.

---

### 1.0.4. THE REAL TRADE-TO-SETTLEMENT WORKFLOW

Let me show you the whole thing clearly.

---

STEP 1 — Client places an ORDER with BROKER

Through:

* Broker trading platform  
* Broker dealer desk  
* Phone  
* Institutional FIX API

Example:  
 “Buy 50,000 units of MTN Nigeria.”

---

STEP 2 — Broker sends order to the EXCHANGE

Broker → NGX order book (for equities)  
 Broker → FMDQ trading system (for bonds)

---

STEP 3 — The trade is EXECUTED on the exchange

Order book matches buyer and seller.

At this moment:

* Buyer \= Broker A  
* Seller \= Broker B  
* Trade reference generated  
* Execution price confirmed

---

STEP 4 — Brokers send trade confirmations to custodians

* Broker A → notifies FSDH of BUY trade  
* Broker B → notifies Stanbic/UBA/Zenith etc. of SELL trade

---

STEP 5 — Custodians validate and generate settlement instructions

FSDH validates:

* Cash available?  
* Account active?  
* Mandate complete?

If OK → FSDH sends BUY settlement instruction to CSD.

Counterparty custodian sends SELL settlement instruction.

---

STEP 6 — CSD matches BOTH instructions

CSD checks:

* Security: same?  
* Quantity: same?  
* Trade ID: same?  
* Date: same?

When they align → settlement achieved.

---

✨ So, your biggest confusion: Where does the client initiate?

A client DOES NOT place trades on the custodian portal.

A client places trades:  
 ✔ Through a **Broker**  
 ✔ NOT the custodian  
 ✔ NOT the CSD

The **custodian portal is post-trade**.

---

### 1.0.5. How does the broker know which custodian manages the client's assets?

A broker knows the client’s custodian because the **client tells the broker during account opening**.

Here is the real process:

STEP A — Client opens a brokerage account

When you open an account with a Nigerian broker, they ask:

* Who is your custodian?  
* Provide your custodian account number (e.g., FSDH, Stanbic IBTC, UBA Global Markets, Zenith Nominees).

This is mandatory because:

* The CSD (CSCS) must know where the client's securities will be delivered.  
* The broker must send trade confirmations to that custodian.

STEP B — Broker links the client’s CSCS account to their custodial account

The client has a **CHN — Clearing House Number** at CSCS.  
 The custodian also has a **CSCS participant code**.

The broker uses both to register:

“Client X → belongs to Custodian FSDH → CHN 12345678.”

---

📌 Why must the broker know the custodian?

Because after executing a trade:

* BUY trades must be settled into the client’s custodial account.  
* SELL trades must come out of the same custodial account.

If the broker does not know the custodian, settlement cannot happen.

---

🎯 Where does the client get the information?

The custodian (e.g., FSDH) gives the client:

* Their **custody account number**  
* Their **CSCS settlement account details**  
* Custodian **participant code**

Client gives this to broker during brokerage onboarding.

---

✅ 2\. Examples of brokers in Nigeria

Some well-known Nigerian stockbrokers:

Top Equities Brokers (NGX licensed):

* Meristem Securities  
* CardinalStone Securities  
* Chapel Hill Denham Securities  
* Stanbic IBTC Stockbrokers  
* FBNQuest Securities  
* ARM Securities  
* CSL Stockbrokers  
* Vetiva Securities  
* Greenwich Securities  
* Coronation Securities

Fixed Income Primary Dealers (Bonds/Treasury Bills):

* Stanbic IBTC Bank  
* FSDH Merchant Bank  
* CitiBank Nigeria  
* Standard Chartered Bank  
* Zenith Bank  
* Access Bank  
* UBA  
* Optimus by Chapel Hill Denham

(Note: For fixed income, many of the big banks are both dealers and settlement banks.)

---

✅ 3\. Can a broker also be a custodian?

✔ YES — but with strict regulatory separation.

Some financial institutions have **both**:

* A brokerage arm  
* A custody arm

Example:

* **Stanbic IBTC**  
  * Stanbic IBTC Bank \= Custodian  
  * Stanbic IBTC Stockbrokers \= Broker

* **FBNQuest**  
  * FBNQuest Trustees \= Custodian services  
  * FBNQuest Securities \= Brokerage

* **Chapel Hill Denham**  
  * CHD Trustees / CHD Nominees \= Custodian/Nominee  
  * CHD Securities \= Broker

BUT they operate as **separate legal entities** because:

* Brokers are regulated by **SEC & NGX**  
* Custodians are regulated by **CBN & SEC**

A bank like FSDH Merchant Bank can also have:

* Custody services

* Brokerage services  
* Asset management  
* Investment banking

All in separate units.

---

🟦 IMPORTANT DISTINCTION:

A broker **executes trades**.  
 A custodian **holds assets and settles trades**.

They can exist in the same group/company but **cannot mix their roles**.

---

⭐ SIMPLE SUMMARY

| Role | What they do | Example in Nigeria |
| ----- | ----- | ----- |
| **Client** | Wants to buy/sell securities | Pension fund, HNI |
| **Broker** | Executes trades on Exchange | Meristem, CardinalStone |
| **Custodian** | Holds assets \+ manages settlement | FSDH, Zenith Nominees |
| **CSD** | Records ownership \+ settles securities | CSCS, FMIS, FMDQ |

**Brokers know the custodian because the client tells them and provides account details during account opening.**

## 1.1. Trade Management and Settlements

### 1.1.1. Instruction vs trade Distinction

The distinction between an Instruction and a Trade is a fundamental architectural concept within the FSDH Custody Solution, specifically engineered to support rigorous operational controls and client transparency within the framework of Trade Management and Settlement (WBS 6.1.1).

#### **1\. Context: Trade Management & Settlement (WBS 6.1.1)**

Trade Management and Settlement (WBS 6.1.1) is identified as the central engine of the custody platform, focusing on the processing and safekeeping of assets. The primary objective of this module is to master the end-to-end lifecycle of a transaction, ensuring accurate capture, validation, and settlement according to market rules. This process requires capturing all mandatory trade details, validating inputs, generating unique trade IDs, and tracking the trade through its lifecycle (Draft $\\to$ Settled).

The clear separation of the client’s request from the system’s transaction record is integral to achieving the control and audit requirements of WBS 6.1.1.

#### **2\. The Distinction: Instruction vs. Trade**

The sources define these two entities based on their origin, status, and role in the transaction workflow:

| Entity | Definition | Purpose/Role | Key Statuses |
| ----- | ----- | ----- | ----- |
| **Instruction** (WBS 6.2.2) | The **client’s request** (e.g., "Buy 100,000 units of SEPLAT"). | It is a *request to act*, which is captured via the Client Portal. | *Submitted*, *Validating*, *Approved*, *Rejected*. |
| **Trade** (WBS 6.1.1) | The **system’s record** of the executed transaction. | It is the official record created *after* the Instruction is approved and executed by the trading desk. | *Draft*, *Validated*, *Matched*, *Settled*, *Failed*. |

#### **3\. Separation as an Operational Control**

The core engine of the custody solution is built on this separation to enable the necessary workflow and internal controls:

1. Instruction Submission: The client uses the Client Portal (WBS 6.2.2) to submit their request, which enters the system as an Instruction record.  
2. Validation and Approval (Maker-Checker): The FSDH Middle Office or Back Office staff must approve and validate the Instruction. This separation supports the Maker-Checker workflow, preventing a single user (or the client) from unilaterally executing a transaction. Role-Based Access Control (RBAC) ensures that a client, who can submit an Instruction, cannot execute a Trade Settlement.  
3. Trade Creation: Only an approved Instruction generates the subsequent Trade record (WBS 6.1.1). This Trade then moves through the settlement lifecycle, including Pre-Settlement Validation (e.g., position checks, limit checks) before settlement instructions are generated for external parties like the CSCS or SWIFT.

#### **4\. Audit and Transparency**

The distinction is vital for maintaining a comprehensive audit trail and ensuring transparency for both the firm and the client.

* **Audit Linkage (WBS 6.2.9):** The **Trade** record must always be linked back to its originating **Instruction** record via a foreign key (Instruction\_ID (FK)). This ensures that the system maintains a complete, traceable lineage from the initial client request to the final settlement record.  
* **Client Tracking:** This linkage supports the **Instruction Tracking & Audit Trail** feature on the Client Portal (WBS 6.2.9), allowing clients to view a searchable list of all submitted Instructions, their status timelines, and the full audit details, including the action taken, the FSDH user involved, and the timestamp. The AuditLog entity is linked to all critical tables, including the Trade and Instruction entities.

In essence, the **Instruction** serves as the verifiable, auditable client mandate, while the **Trade** serves as the internal operational record that governs the actual settlement process (WBS 6.1.1).

---

**Analogy:** The Instruction versus Trade distinction is similar to the separation between a prescription and filling the prescription at a pharmacy. The **Instruction** is the doctor's **prescription**—the mandated request (e.g., "dispense 50mg of drug X"). The **Trade** is the pharmacist’s **transaction record**—the internal ledger entry detailing the execution (e.g., *Checked*, *Dispensed*, *Paid*, *Settled*), which only happens *after* the prescription is validated (approved) and prepared. The prescription ID is linked to the transaction record to prove that every drug dispensed was backed by a valid, approved request.

### 1.1.2.Trade Capture and Validation (limits, position checks)

The discussion of **Trade Capture & Validation** is central to **Trade Management and Settlement (WBS 6.1.1)**, which functions as the core engine of the FSDH custody platform. This process is crucial for enforcing internal controls and preventing errors before transactions are submitted for market settlement.

The objective of Trade Management and Settlement (WBS 6.1.1) is to master the end-to-end lifecycle of a trade instruction, ensuring that transactions are accurately captured, validated, and ultimately settled in accordance with market rules.

#### **1\. Trade Capture Requirements**

Trade Capture is the process of inputting the necessary transaction details into the system. The system must ensure that all **mandatory trade details** are captured before a transaction can be processed.

Key details that must be captured include:

* **Instrument ID/ISIN:** This security must exist within the system’s **Instrument** master file.  
* **Account ID:** The associated client account must exist and be *active* in the **Account** master file.  
* **Trade Date & Settlement Date:** These dates define when the transaction occurred and when the cash and securities must exchange hands (e.g., T+2).  
* **Quantity & Price:** These are used for calculation and accurate valuation.  
* **Unique Trade ID:** The system must generate an immutable, system-generated identifier (e.g., `TRD-YYYYMMDD-#####`) for internal tracking and audit purposes.

This process is generally encapsulated within a designated API endpoint, such as the **FastAPI Endpoint (`/trades/capture`)**, which contains all the validation logic.

#### 

#### **2\. Validation: Position Checks and Limits**

Validation within WBS 6.1.1 involves **Pre-Settlement Validation**, where the system automatically checks crucial business rules upon trade capture to prevent operational failures and financial risk. The requirement is specifically to **validate trade inputs and enforce trade, price & period limits before saving**.

#### **Position Checks (Short Selling Control)**

A fundamental validation control is the **Position Check**, designed to prevent a client from selling assets they do not own.

* For a **sell trade**, the system must **verify that the client has a sufficient Holding quantity to cover the sale**.  
* This control directly addresses a key investment risk: failed trade settlements. A custodian is obligated to ensure that clients do not put themselves in a position where they have failed trades, which can lead to penalties from the depository side. If a client attempts to sell without the securities in place, the custodian is responsible for mitigating that risk. The Position Check enforces this mitigation at the point of capture.

#### **Limit Checks**

The system must also enforce financial and concentration boundaries defined for the client or account.

* **Limit Checks** verify the trade value against defined client/account limits.  
* These limits can include parameters such as the **maximum trade size** or **concentration limits**.

#### **Other Account Status Checks**

Beyond asset and value checks, the system performs necessary compliance and status validations:

* The system verifies the **Account Status**, ensuring the account is not frozen, restricted, or pending KYC clearance before the trade proceeds.

#### **3\. Consequences and Audit Trail**

If any validation check fails (e.g., due to insufficient position or exceeding a limit), the custody solution enforces strict controls:

* **Rejection:** If any check fails, the trade must be **rejected immediately**.  
* **Audit Trail:** An **AuditLog** entry is created for the rejection, ensuring that the system maintains audit logs for all trade changes and failed settlements.

In summary, Trade Capture and Validation is the mandatory gateway in the Trade Management lifecycle (6.1.1) that transforms an approved client request into an actionable Trade, while simultaneously using Position Checks and Limit Checks to safeguard the client and the bank from operational risks like short selling and failed settlements.

### 1.1.3. Trade Lifecycle (Draft, Matched, Settled, Failed)

The **Trade Lifecycle** is a core component of **Trade Management and Settlement (WBS 6.1.1)**, which is the central engine responsible for processing and safeguarding assets within the FSDH Custody Solution. Tracking the trade through its lifecycle is a critical task defined for WBS 6.1.1.

The sources explicitly define the key stages a **Trade** record progresses through, starting after a client's **Instruction** has been approved and a Trade record is created.

#### **1\. Key Statuses in the Trade Lifecycle (WBS 6.1.1)**

The sources detail the required status progression for a trade record, from creation through final disposition:

| Status | Definition/Context |
| ----- | ----- |
| **Draft** | This is an initial status assigned when the trade record is first generated or captured in the system. |
| **Validated** | This status is achieved after the trade has successfully passed the **Pre-Settlement Validation** checks, which include Position Checks (ensuring sufficient holdings for sales) and Limit Checks (enforcing trade size restrictions). |
| **Matched** | This status signifies that the trade details have been confirmed by the **Counterparty** or the **Central Securities Depository (CSD)**, such as the CSCS. This confirmation is crucial before settlement can proceed. |
| **Settled** | This is the final successful status. It means that the **Delivery vs. Payment (DVP)** principle has been achieved—securities and cash have successfully exchanged hands. Once a trade reaches the 'Settled' status, the system must update the client's **Holding** quantity and their **Cash Balance**. |
| **Failed** | This status indicates that the trade **did not settle** on the contractual Settlement Date (S). Failed trades typically result from issues like a lack of cash, insufficient securities, or technical errors. |

#### **2\. Operational Requirements and Integrations**

The management of the trade lifecycle involves several key operational requirements and integrations mandated by the sources under WBS 6.1.1:

1. **Tracking and Audit:** The system must actively track the progression of the trade lifecycle (Draft $\\to$ Validated $\\to$ Matched $\\to$ Settled $\\to$ Closed). Furthermore, **Audit Logs** must be maintained for all trade changes, including every time a trade status changes (e.g., `Validated` $\\to$ `Settled`).  
2. **Settlement Instruction Generation:** Once a trade is validated, the system is required to automatically generate settlement instructions. For domestic Nigerian market trades, this means sending details to the **CSCS**. For international trades, this involves generating the necessary **SWIFT MT54x** messages.  
3. **Status Updates:** The trade status must be updated based on confirmation received from external systems. The system is required to **send SWIFT messages automatically and update trade status on confirmation** (using the SWIFT Network API). The demo system simulates this critical step via a `POST /trades/{trade_id}/settle` endpoint, showing how external confirmation changes the `settlement_status` to `'Settled'`.  
4. **Exception Management (Failed Trades):** A high-priority requirement is the mechanism for handling failed settlements. If a trade status moves to 'Failed', the system must automatically **trigger the creation of a ReconException record** and send internal alerts for investigation. Failed trade settlements are identified as a significant investment risk that custodians must mitigate, as they can lead to penalties from the depository side.  
5. **Final Position and Cash Update:** When a trade reaches the **Settled** status, it triggers critical updates to the internal Book of Record. The security position is updated in the **Holding** entity, and the corresponding cash movement must be communicated to the **Flexcube** (Core Banking) system via API.

#### **3\. Some terminologies** 

This statement highlights the critical final step in the Trade Management and Settlement lifecycle (WBS 6.1.1): updating the official accounts following a successful settlement. Here is an explanation of the three components you inquired about, drawing on the provided sources:

1\. Internal Book of Record (BoR)

The **Internal Book of Record (BoR)** refers to the definitive, internal data set maintained by the FSDH Custody System that accurately reflects the client’s entitlements, positions, and balances.

* **Objective and Necessity:** The primary objective of the entire custody solution, particularly the Asset Servicing and Data Integrity module (WBS 6.1.3, 6.1.5), is to ensure this internal book of record is accurately maintained. The BoR serves as the authoritative source of truth regarding a client’s ownership.  
* **Composition:** The Book of Record primarily comprises the **Holding** and **Account** tables.  
* **Data Integrity:** Maintaining the accuracy of the internal Book of Record is achieved through rigorous **Reconciliation** (WBS 6.1.5). This process confirms that the FSDH Custody System's BoR matches independent external records, specifically the security positions held at the **CSCS** (Position Recon) and the cash balances held in **Flexcube** (Cash Recon).  
* **Trigger for Update:** When a trade reaches the **'Settled'** status, the system must update this internal Book of Record to reflect the change in asset ownership and cash balance.

2\. Holding Entity

The **Holding entity** (or table) is the specific component of the Internal Book of Record that tracks a client's securities inventory.

* **Definition:** The sources define the **Holding** table as the **definitive record of the client's current, settled inventory**. It represents the security position held by the client at any given time.  
* **Update Rule:** Crucially, the Holding entity is **only updated *after* a trade's status moves to 'Settled'**. This ensures that unsettled or failed trades do not prematurely impact the client's available securities balance or reported position.  
* **Operational Use:** The holding quantity is essential for operational controls, such as **Position Checks** during the Trade Capture and Validation phase. For a sell trade, the system must verify that the client has sufficient **Holding** quantity to cover the sale before the trade is executed.  
* **Other Triggers:** While settlement is a primary trigger, the Holding entity is also updated during **Corporate Action Management** on the Payment Date, such as when new shares or benefits are distributed.

3\. Flexcube (Core Banking)

**Flexcube** is identified as an **Internal** system integration partner, specifically the bank’s **Core Banking System**.

* **Purpose of Integration:** Flexcube is critical for managing the **cash leg** of any transaction. The integration is necessary for:  
  * **Cash Settlements:** Facilitating the actual movement (debit or credit) of client cash balances when a trade settles.  
  * **Account Validation:** Performing initial validation of client cash accounts.  
  * **Client Master Synchronization:** Ensuring consistency between client profiles in the custody system and the core banking system.  
* **Mode and Priority:** The sources highlight that the integration with Flexcube is **two-way** and of **High** importance, signifying that it is a mission-critical dependency for the custody platform.  
* **Settlement Workflow:** When a trade successfully settles, the Custody Solution sends a payment instruction to the **Flexcube API** to update the client's cash balance. This step ensures financial control by making sure the security movement (in the **Holding** entity) and the cash movement (in Flexcube) are synchronized.  
* **Reconciliation Requirement:** The system is required to **Reconcile Cash Recon** by comparing the internal **Cash Balance** with the balance reported by **Flexcube** to ensure data integrity (WBS 6.1.5). Furthermore, the system is mandated to **Schedule daily Flexcube synchronization** for cash accounts.

### 

### 1.1.4. Settlement Instruction Generation (SWIFT MT54x, CSCS)

The generation of settlement instructions (SWIFT MT54x, CSCS) is a critical component of the **Trade Management and Settlement (WBS 6.1.1)** module, which is the central engine of the FSDH Custody platform focused on ensuring transactions are accurately processed and settled.

This process transforms a validated internal trade record into a structured message that external market infrastructures can process, leading to the exchange of securities and cash.

#### **1\. Context within Trade Management (WBS 6.1.1)**

Trade Management and Settlement (WBS 6.1.1) requires the custody solution to move a trade through its lifecycle (Draft $\\to$ Validated $\\to$ Matched $\\to$ Settled $\\to$ Closed). The process of generating settlement instructions occurs immediately after a trade is successfully captured, validated against business rules, and pre-settlement checks are passed.

The custody solution has a strict mandate to be robustly integrated with external systems for this purpose, with settlement being described as one of the most critical, high-risk work packages.

#### **2\. The Instruction Generation Requirement**

Once a trade is validated internally, the FSDH system must **automatically generate settlement instructions**. The type of instruction generated depends on the location and nature of the asset being traded:

#### **A. Domestic Settlement via CSCS**

* **Target Market:** The instructions are directed toward the **Central Securities Clearing System (CSCS)** for trades executed in the domestic Nigerian market.  
* **Role of CSCS:** The CSCS acts as the central depositary for domestic debt and equities, making it the primary interaction point for domestic trade processing.  
* **Action:** For domestic Nigerian trades, instruction generation means **sending details to the CSCS**.  
* **Integration:** The CSCS integration is crucial for the custody system to **validate domestic equity and bond trades** and to fetch real-time position updates, alongside its role in processing corporate actions.

#### **B. International Settlement via SWIFT MT54x**

* **Target Market:** This method is used for **international trades**.  
* **Role of SWIFT:** The **SWIFT Network** is identified as the global messaging network used for sending and receiving secure settlement instructions. It is listed as a critical, high-priority, two-way external integration.  
* **Action:** For international transactions, instruction generation involves **generating the necessary SWIFT MT54x messages**.  
* **WBS Mandate:** The Custody Core Solution (WBS 6.1.1) is explicitly required to **send SWIFT messages automatically**.  
* **Messaging Standard:** SWIFT messaging includes MT5xx/MX/ISO20022 standards for settlement.

#### **3\. Post-Generation and Status Update**

The generation and sending of these instructions initiate the external confirmation phase of the trade lifecycle:

1. **Trade Matching:** After instructions are generated, the system must wait to receive confirmation that the trade details match the counterparty's records or the Central Securities Depository (CSD). This relies on monitoring updates from the **CSCS** or the **SWIFT network**.  
2. **Status Update:** Receiving confirmation from the **SWIFT API** is necessary to **update the trade status** to 'Matched' and eventually to 'Settled' (once Delivery vs. Payment is achieved).  
3. **Failed Settlements:** If settlement fails on the agreed Settlement Date (S), often due to issues like a lack of securities or cash, the system is mandated to **trigger automatic exceptions** (a `ReconException` record). A failed trade is detrimental and can result in penalties from the depository side.

In summary, settlement instruction generation acts as the bridge between the internal validated transaction record (the Trade) and the external market mechanism, requiring seamless and automated integration with local infrastructure (CSCS) and global messaging standards (SWIFT MT54x) to ensure timely settlement.

#### **5\. Content of a settlement instruction** 

Before a trade can be matched, the custody system must generate and send the settlement instruction to the CSD (e.g., CSCS)

This is exactly how the trade lifecycle works:

1. Trade is captured → validated  
2. Custody system generates **settlement instruction**  
3. Custody system sends the instruction to the **CSD / settlement venue**  
4. CSD compares the instruction with the counterparty’s instruction  
5. If the details match → **Trade moves to “Matched”.** Then the trade can settle

So yes — the settlement instruction is the **document/message** the CSD uses to match your side of the trade with the other side (e.g., broker, custodian, counterparty).

What is inside a Settlement Instruction?

It is *not just trade details.*  
It contains **all required information** for settlement and matching.

Think of it as:

“Everything the CSD needs to know to move securities and cash correctly.”

A typical settlement instruction contains:

 1\. Trade Details

* Buy/Sell indicator  
* ISIN / Instrument ID  
* Trade date  
* Settlement date  
* Quantity  
* Price  
* Net amount (cash to pay/receive)

2\. Parties Involved

* Custodian ID (FSDH)  
* Broker or counterparty ID  
* Counterparty’s custodian  
* CSD participant codes  
* Market place ID (e.g., CSCS account code)  
* 

3\. Account Information

Both sides must specify the accounts the shares will move between:

Securities accounts:

* Client’s securities account at CSCS  
* Counterparty’s securities account

Cash accounts:

* Client’s cash account  
* Custodian’s correspondent account  
* Settlement bank information

* 

4\. Settlement Parameters

* Settlement type (DVP, RVP, FOP, etc.)  
* Settlement currency  
* Settlement location (Nigeria vs international)  
* Market type (equities, fixed income, money market)

5\. Unique Identifiers

* Settlement instruction reference number (SID)  
* Trade ID  
* Client ID  
* Broker reference  
* Exchange transaction reference (if available)

6\. Special Instructions

Only if applicable:

* Partial settlement allowed?  
* Auto-collateralization?  
* Stamp duties / taxes  
* FX instructions (for international trades)

📌 Summary of What goes in a Settlement Instruction

A settlement instruction is:

**Trade Details** \+ **Account Details** \+ **Settlement Rules** \+ **Identifiers**.

This is far more than just basic trade data.

---

🧠 Why Matching Requires a Settlement Instruction

The CSD cannot “match” unless **both parties** send their settlement instructions:

* FSDH sends instruction for Client A  
* The counterparty (e.g., the broker's custodian) sends their own instruction

The CSD compares:

| Field | FSDH Instruction | Counterparty Instruction |
| ----- | ----- | ----- |
| ISIN | ✔ Should match | ✔ |
| Quantity | ✔ | ✔ |
| Price | ✔ | ✔ |
| Buy/Sell | ✔ | ✔ |
| Counterparty account | ✔ | ✔ |
| Settlement date | ✔ | ✔ |

If all key fields match → **Status \= Matched**  
 If not → **Unmatched / Pending**

---

📘 Example: Nigeria (CSCS)

Your message to CSCS may contain:

`InstructionID: SI20250101-00123`

`TradeID: TRD45892`

`ClientAccount: CSCS-55678`

`Counterparty: BrokerCode-22`

`ISIN: NGMTNN000001`

`Quantity: 10,000`

`TradePrice: 250.00`

`SettlementAmount: 2,500,000`

`SettlementDate: 2025-01-05`

`BuySell: BUY`

`SettlementMode: DVP`

`CashAccount: 1012345678 (FSDH at settlement bank)`

This is not the official format, but illustrates the fields.

---

📘 Example: International (SWIFT MT541/543)

For a **Receive Against Payment (RVP)** transaction:

`:20C: Instruction Reference`

`:95P: Party BIC Codes`

`:36B: Quantity`

`:35B: ISIN and instrument details`

`:98A: Trade Date`

`:98A: Settlement Date`

`:22F: Buy/Sell indicator`

`:19A: Net Amount`

`:97A: Cash Account`

### 1.1.5. Failed Settlement Exception Triggering

The sources clearly identify **Failed Settlement Exception Triggering** as a mandatory and high-priority control requirement within the **Trade Management and Settlement (WBS 6.1.1)** module of the FSDH Custody Solution. This mechanism is crucial for operational risk mitigation and client protection.

#### **1\. Context within Trade Management (WBS 6.1.1)**

Trade Management and Settlement (WBS 6.1.1) governs the full lifecycle of a transaction, from the initial capture to the final status of `Settled` or `Failed`.

* A trade is designated as **Failed** if it does not complete settlement on the agreed Settlement Date (S).  
* Failure usually occurs when the client or counterparty is unable to meet their obligations, such as lacking the necessary **securities** for a sell trade or lacking the necessary **cash** for a buy trade.  
* The system must track the trade lifecycle through status changes, including the transition to `Failed`.

#### **2\. The Mandate for Exception Triggering**

The FSDH custody system has a specific, high-priority requirement to handle failed trades:

* **Automatic Triggering:** The custody core solution (WBS 6.1.1) is explicitly mandated to **Trigger automatic exceptions for failed settlements**.  
* **Exception Record Creation:** When a settlement failure occurs, the system must automatically create a **ReconException** record. The general requirement for exception management (WBS 6.1.6) is to **auto-create exceptions with category and ID**.  
* **Internal Alert:** The triggering of an exception ticket (a break) signals an internal alert that requires immediate investigation by custody staff.

### **3\. Operational and Reputational Consequences of Failure**

The sources emphasize the negative ramifications of failed settlements, highlighting why automatic exception triggering is critical:

* **Mitigating Risk:** The custodian is responsible for ensuring clients do not put themselves in a position where they have failed trades.  
* **Reputational Harm:** A failed trade "will speak poorly on the custodian and even on the client" who initiated the instruction.  
* **Penalties:** Failed settlements can result in **penalties** issued from the depository side (e.g., CSCS) to both the custodian and the client.  
* **Custodian's Role:** The custodian bears the **onus** to chase clients and counterparties to ensure trades settle timely and to avoid recording a failed trade.

### **4\. Integration with Reconciliation**

The failed settlement exception triggering links directly to the broader **Reconciliation** module (WBS 6.1.5), which is the foundational operational control for data integrity.

* A difference found during reconciliation is termed a **Reconciliation Exception** or "break".  
* A failed settlement represents a specific, high-risk operational break that must be formalized as a **ReconException** record for tracking.  
* Staff must then use the resolution workflow to investigate and resolve these breaks, which involves classifying the reason (e.g., Timing difference, Data error, True break) and marking the exception as *Resolved* once corrected.

The mechanism of failed settlement exception triggering acts as the system's internal alarm bell, immediately translating a high-risk operational failure (the inability to settle on time) into a formally tracked control item (**ReconException**) that ensures accountability and rapid resolution, thereby safeguarding the client's assets and the custodian's reputation.

So as I said earlier, I have an existing demo system but I want to improve upon it, starting with the trade capture and settlement module. I have the following information 

1\. The needed features that the module must perform   
2\. The list of database tables needed, their schema and where they will be used 

3\. List of API Integrations, their request and response bodies. 

NEEDED FEATURES  
The Trade Capture and Settlement module (WBS 6.1.1) is the central transaction engine of the custody platform. It is responsible for accurately capturing, validating, executing, and finalizing all client transactions.

Here is an itemized list of the required features and their specific requirements for your demo:

### **1\. Trade Capture and Identification**

| Unique Function | Requirements |
| ----- | ----- |
| **Capture Mandatory Trade Details** | Must capture and validate the following key details for every transaction: **Instrument ID/ISIN**, **Account ID** (must be active), **Trade Date**, **Settlement Date**, **Quantity**, and **Price**. |
| **Generate Unique Trade ID** | Must automatically generate an **immutable, system-generated identifier** (e.g., TRD-YYYYMMDD-\#\#\#\#\#) for internal tracking and audit purposes. |
| **Link Trade to Instruction** | The created Trade record must maintain a Foreign Key link back to its initiating **Instruction** record to maintain a complete audit trail. |

### **2\. Validation and Pre-Settlement Controls**

| Unique Function | Requirements |
| ----- | ----- |
| **Validate Trade Inputs and Enforce Limits** | Must automatically check business rules upon capture. Checks include enforcing **trade, price & period limits**. |
| **Perform Position Checks (Short Selling Control)** | For a sell trade, the system must verify the client has **sufficient Holding quantity** to cover the sale. If lacking, the trade should be rejected. |
| **Perform Account Status Checks** | Must ensure the associated client account is **not frozen, restricted, or pending KYC clearance** before processing. |
| **Immediate Rejection and Logging** | If any validation check fails (e.g., insufficient position), the trade must be **rejected immediately**, and an entry must be created in the **AuditLog** for the rejection event. |

### **3\. Settlement Instruction Generation and Matching**

| Unique Function | Requirements |
| ----- | ----- |
| **Generate Settlement Instructions** | Once validated, the system must **automatically generate** the necessary external settlement instructions. |
| **Process Domestic Settlement (CSCS)** | For domestic Nigerian market trades, this involves **sending details to the CSCS**. |
| **Process International Settlement (SWIFT)** | For international trades, this involves **generating and automatically sending the necessary SWIFT MT54x messages** (using SWIFT MT5xx/MX/ISO20022 standards). |
| **Track External Matching Status** | The system must monitor for confirmation from the **CSCS or the SWIFT network** to update the trade status to Matched. |

### **4\. Trade Lifecycle Management and Failure Handling**

| Unique Function | Requirements |
| ----- | ----- |
| **Track Trade Lifecycle** | The system must track the trade status through its entire mandatory lifecycle: **Draft $\\to$ Validated $\\to$ Matched $\\to$ Settled $\\to$ Closed**. |
| **Trigger Automatic Exceptions for Failed Settlements** | If the trade does not settle by the Settlement Date (S) (due to lack of cash or securities), the system must immediately mark the trade as Failed and **Trigger automatic exceptions**. |
| **Create ReconException Record** | The failure must result in the auto-creation of a **ReconException** record, generating an internal alert for staff investigation. |

### 

### 

### 

### **5\. Post-Settlement Finalization and Reporting**

| Unique Function | Requirements |
| ----- | ----- |
| **Update Client Inventory** | The client's definitive inventory record (the **Holding** table) must **only be updated** *after* the trade status successfully moves to Settled. |
| **Settle Cash Component** | Once the trade is settled (DVP achieved), the system must send a payment instruction to the bank's Core Banking System (e.g., **Flexcube API**) to process the cash debit or credit. |
| **Integrate with General Ledger (GL)** | The system must report the financial entries of the settled trade to the bank’s central **General Ledger (GL)** for accounting and financial reconciliation. |
| **Provide Downloadable Confirmation Reports** | The system must generate and provide downloadable confirmation reports. |
| **Send Settlement Notifications** | The system must automatically send notifications upon settlement completion using the **SMTP/Email System**. |

### **6\. Control and Audit**

| Unique Function | Requirements |
| ----- | ----- |
| **Maintain Audit Logs** | All critical activities, including **every change to the trade status** (Validated $\\to$ Settled), must be logged in the legal, immutable **AuditLog**. |

For the Trade Capture and Settlement module (WBS 6.1.1), the sources define several core databases (DB entities) required to manage the trade lifecycle and ensure final settlement and control.

### **Required Database Entities and Data Elements**

Below is a list of the core database entities needed for the Trade Capture and Settlement module, the data they must store, the features that rely on them, and their dependencies.

| DB Entity (Table Name) | Essential Data Fields to Store | Primary Feature(s) Needing This Data | Dependent DB Entities |
| ----- | ----- | ----- | ----- |
| **Trade** | Trade\_ID (Unique, Immutable), Instruction\_ID (FK), Instrument ID/ISIN (FK), Account ID (FK), **Trade Date**, **Settlement Date**, Quantity, Price, settlement\_status (Draft, Validated, Matched, Settled, Failed, Closed), Counterparty\_ID. | Trade Capture, Trade Lifecycle Tracking, Settlement Instruction Generation, Failed Settlement Exception Triggering. | **AuditLog**, **ReconException**, **Holding** (Post-settlement) |
| **Holding** | Account ID (FK), Instrument ID/ISIN (FK), Quantity, Value, Date\_Updated. | Position Checks (Must be referenced for sell trades), Update Client Inventory (Updated only upon Settled status), Position Reconciliation. | **Trade**, **ReconException**, **CashBalance** (Indirectly via portfolio valuation) |
| **Instrument** | Instrument ID/ISIN, latest\_price, exchange, market, price\_source, Asset\_Classification (Equity, Bond, etc.). | Mandatory Field Capture (Must exist in this file), Price Limit Checks, Valuation (for client reporting). | **Trade**, **Holding**, **MarketData** |
| **AuditLog** | User ID (FK), Table Name (Trade, Holding), Record ID, Action Details (e.g., "Status changed to Settled"), **Timestamp**. | Maintain Audit Logs (Every status change, rejection, and critical action must be logged). | **Trade**, **Instruction**, **User** |
| **ReconException** | Trade\_ID (FK) (for failed settlement breaks), Break\_Category (Cash, Position, Trade), Exception\_ID (Auto-generated), Reason (Root cause entry), **Creation\_Timestamp**, Resolution\_Status (Open/Resolved), Assigned\_User (FK). | Failed Settlement Exception Triggering (Auto-created when trade fails), Trade Reconciliation (Break recording). | **Trade**, **Holding**, **Account** |
| **Account** | Account ID, Client ID (FK), Account\_Status (Active, Restricted, Frozen), KYC\_Status, Trade\_Limits. | Account Status Checks, Mandatory Field Capture. | **Trade**, **Holding**, **CashBalance** |
| **CashBalance** | Account ID (FK), Currency, Balance, **Last\_Updated\_Timestamp**. | Cash Reconciliation, Cash Leg Settlement, Position/Cash Movement Checks. | **Flexcube** (Source of truth), **Trade** (Updates balance via Flexcube API). |

### 

### 

### 

### 

### **API Integrations Required for Module Features**

The Trade Capture and Settlement module relies heavily on high-priority, two-way integrations with both internal FSDH systems and external market infrastructures.

| Integrated System | Purpose of Integration | Request Data (Data to be sent by Custody System) | Response Data (Data expected from the API) | Features Supported |
| ----- | ----- | ----- | ----- | ----- |
| **SWIFT Network** | Settlement messaging and confirmation for international trades. | **Settlement Instruction (MT54x/ISO 20022 message):** Trade\_ID, Instrument ID/ISIN, Settlement Date, Quantity, Currency, Counterparty/Sub-custodian details. | **Confirmation Message (MT548/MT544/MT545):** Acknowledgement Status (Matched/Unmatched), Settlement Status (Settled/Failed), Reason Code (for failure), Transaction Reference. | Settlement Instruction Generation, Status Update/Matching. |
| **CSCS (Central Securities Clearing System)** | Settlement instruction generation, trade validation, and matching for domestic trades. | **Settlement Instruction:** Trade\_ID, Client Account Number, ISIN, Quantity, Trade Date, Settlement Date. | **Confirmation Status:** Settlement Status (Settled/Failed), Matching Status, Position Update (real-time position feed). | Settlement Instruction Generation, Trade Matching, Position Checks (pre-settlement). |
| **Flexcube (Core Banking System)** | Final cash settlement (credit/debit) and cash balance reconciliation. | **Payment Instruction:** Account ID, Currency, Amount (Debit/Credit), Trade\_ID (Reference). | **Transaction Status:** Confirmation Status (Successful/Failed), New Cash Balance. | Cash Leg Settlement, Cash Reconciliation. |
| **NGX / FMDQ** | Trade execution confirmation and market data (prices). | **Query Price/Trade Validation:** Instrument ID/ISIN. | **Trade Confirmation Details** (for trade reconciliation), Latest Price. | Trade Reconciliation, Price Limit Checks. |
| **General Ledger (GL)** | Posting financial entries for settled trades. | **GL Posting:** Account ID, Date, Amount, GL Code (Debit/Credit), Trade\_ID (Reference). | **Acknowledgement Status** (Success/Failure of posting). | Post-Settlement GL Reporting. |
| **SMTP/Email System** | Sending notifications upon settlement completion. | **Email Request:** Recipient Email, Subject (e.g., "Settlement Complete"), Trade Confirmation details. | **Status** (Email Sent/Failed). | Send Settlement Notifications. |

### **Interaction with Other Modules**

The Trade Capture and Settlement module (WBS 6.1.1) is central to the platform and forms mandatory linkages with almost every other core module:

* **Instruction Management (WBS 6.2.2):** The Trade module is dependent on the Instruction module. A **Trade** is only created *after* an **Instruction** is submitted, validated, and approved by the Middle Office. The Trade must link back to its Instruction.  
* **Instrument Coverage & Market Data (WBS 6.1.2):** The Trade module relies on the **Instrument** master file to exist before a trade can be captured. It uses the price data and instrument classification to perform validation (e.g., price limits).  
* **Position Keeping (Holding Entity):** Trade settlement is the *only* event that alters the definitive client inventory (**Holding**). The Holding must be checked *before* a sell trade is processed (Position Checks) and updated *after* a trade settles successfully (Asset Movement).  
* **Reconciliation & Exception Management (WBS 6.1.5, 6.1.6):** When a trade fails to settle on time, the Trade module automatically creates a **ReconException** record, integrating directly with the Exception Management workflow for operational staff to resolve the break.  
* **Audit Trail (WBS 6.1.12):** Every state change in the Trade module (Draft $\\to$ Settled, or rejection) must trigger an immutable entry in the central **AuditLog** for regulatory compliance and transparency.  
* **Client & Account Management (WBS 6.1.7):** The Trade module must validate the existence and status of the client's **Account** before processing the trade, enforcing status checks (e.g., ensuring the account is not frozen).

NEEDED API SERVICES TO BE MADE

The Trade Capture and Settlement module (WBS 6.1.1) requires robust, high-priority integrations with both external market infrastructure and internal FSDH systems to execute and finalize transactions.

Based on the required features and the sources, here is a list of the necessary API integrations, along with the request and response data needed for creating mock APIs:

---

### **External Market Infrastructure Integrations**

These integrations are crucial for settlement, matching, and obtaining necessary market data.

| API Integration | Purpose & Feature Reference | Request Data (Outbound) | Response Data (Inbound) |
| ----- | ----- | ----- | ----- |
| **1\. SWIFT Network** (High Priority, 2-WAY) | **International Settlement:** Generating and sending MT54x messages for trade settlement and receiving confirmation/status updates. Also used for market data and corporate action notifications. | **Settlement Instruction (MT54x format):** Trade\_ID, Instrument\_ISIN, Settlement\_Date, Quantity, Currency, Counterparty\_Details. **Market Data Fetch:** ISIN\_List, Date. | **Confirmation Status (MT548/MT544/MT545):** External\_Ref\_ID, Trade\_ID (Our Ref), Settlement\_Status (e.g., Settled, Failed), Reason\_Code (if failed), Timestamp. **Market Data:** ISIN, Latest\_Price, Source\_Timestamp. |
| **2\. CSCS (Central Securities Clearing System)** (High Priority) | **Domestic Settlement & Matching:** Sending domestic settlement details and fetching real-time position updates and pricelists. Also used for **Position Reconciliation**. | **Send Settlement Details:** Trade\_ID, Client\_Account\_Number, ISIN, Quantity, Trade\_Date, Settlement\_Date. **Position/Price Query:** Account\_ID, ISIN\_List. | **Settlement Status:** Trade\_ID (Our Ref), CSCS\_Ref, Settlement\_Status (Settled/Failed), Matching\_Status. **Position/Price Data:** ISIN, Holding\_Quantity, Latest\_Price, Source\_Timestamp. |
| **3\. NGX/FMDQ (Nigerian Exchanges)** (High Priority) | **Trade Reconciliation & Market Data:** Fetching final trade execution details and market prices for valuation. | **Trade Confirmation Query:** External\_Trade\_Ref, Trade\_Date. **Price Fetch:** ISIN\_List, Date. | **Trade Details:** Quantity, Executed\_Price, Counterparty\_ID. **Market Data:** ISIN, Latest\_Closing\_Price, Source\_Timestamp. |

### **Internal FSDH System Integrations**

These integrations are necessary for finalizing the cash leg of the transaction, tax posting, and operational control.

| API Integration | Purpose & Feature Reference | Request Data (Outbound) | Response Data (Inbound) |
| ----- | ----- | ----- | ----- |
| **4\. Flexcube (Core Banking System)** (High Priority, 2-WAY) | **Cash Leg Settlement:** Sending payment instructions to debit/credit the client’s cash balance upon DVP (Delivery vs. Payment) settlement. Also used for **Cash Reconciliation**. | **Payment Instruction:** Account\_ID (Client Cash Account), Amount, Currency, Transaction\_Type (Debit/Credit), Trade\_ID (Reference). **Balance Query:** Account\_ID. | **Transaction Status:** Confirmation\_Status (Success/Failure), Flexcube\_Ref, New\_Balance. **Balance Response:** Current\_Balance, Last\_Updated\_Time. |
| **5\. General Ledger (GL)** (High Priority, 2-WAY) | **Financial Reporting:** Posting the financial entries (revenue, expense, income, and tax postings) related to the settled trade. | **GL Posting Entry:** Trade\_ID (Reference), GL\_Code, Amount, Currency, Debit\_Account, Credit\_Account. | **Acknowledgement Status:** Posting\_ID, Status (Success/Failure), Error\_Details. |
| **6\. Email System (SMTP)** (High Priority, 1-WAY) | **Notifications:** Sending settlement completion reports and notifications. | **Email Request:** Recipient\_List (Email/Phone), Subject, Body\_Content (Trade details), Attachment (Confirmation report). | **Status:** Delivery\_Status (Sent/Failed). |

### **Control and Security Integrations**

| API Integration | Purpose & Feature Reference | Request Data (Outbound) | Response Data (Inbound) |
| ----- | ----- | ----- | ----- |
| **7\. Active Directory (AD)** (High Priority, 2-WAY) | **User Authentication:** While primarily for core system users (staff), this is mandated for **Multi-Factor Authentication (MFA)** and user credential validation. | **Authentication Request:** Username, Password. **MFA Check:** Username, OTP\_Code. | **Authentication Response:** Status (Authenticated/Failed), User\_Role, AD\_Attributes. **MFA Check:** MFA\_Status (Success/Failure). |

Below are some of the requirements I want  
1\. Now I we will still be working with dummy data but they must be stored in database, We should be able to read and write from the db.   
2\. There are a lot of API integrations, we can use the real APIs now but I want the AI to create mock services for the APIs that can receive requests and send a response.   
3 Before you give me the comprehensive prompt for the AI, I want you to give me th  
