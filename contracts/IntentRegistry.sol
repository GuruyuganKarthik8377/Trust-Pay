// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract IntentRegistry {
    // Events for the audit layer log
    event IntentCreated(string indexed intentId, address indexed creator, uint256 timestamp);
    event FundsReleased(string indexed intentId, address indexed creator, uint256 timestamp);
    event RefundIssued(string indexed intentId, address indexed creator, uint256 timestamp);
    event EmergencyTransfer(string indexed intentId, address indexed creator, uint256 timestamp);

    // Keep track of intents to prevent duplicate actions or replay attacks if needed.
    // For a simple audit layer, we just record that an intent exists.
    mapping(string => bool) public intentExists;

    /**
     * @dev Log the creation of an intent
     * @param intentId unique identifier for the intent
     */
    function logIntentCreation(string calldata intentId) external {
        require(!intentExists[intentId], "Intent already exists");
        intentExists[intentId] = true;
        emit IntentCreated(intentId, msg.sender, block.timestamp);
    }

    /**
     * @dev Log the release of funds for an intent
     * @param intentId unique identifier for the intent
     */
    function logFundsReleased(string calldata intentId) external {
        require(intentExists[intentId], "Intent does not exist");
        emit FundsReleased(intentId, msg.sender, block.timestamp);
    }

    /**
     * @dev Log a refund for an intent
     * @param intentId unique identifier for the intent
     */
    function logRefundIssued(string calldata intentId) external {
        require(intentExists[intentId], "Intent does not exist");
        emit RefundIssued(intentId, msg.sender, block.timestamp);
    }

    /**
     * @dev Log an emergency transfer for an intent
     * @param intentId unique identifier for the intent
     */
    function logEmergencyTransfer(string calldata intentId) external {
        require(intentExists[intentId], "Intent does not exist");
        emit EmergencyTransfer(intentId, msg.sender, block.timestamp);
    }
}
