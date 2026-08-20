// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title AgentProof Registry
/// @notice A compact reputation primitive for AI agents on X Layer.
contract AgentProofRegistry {
    struct AgentProfile {
        string handle;
        string metadataURI;
        uint64 registeredAt;
    }

    struct Attestation {
        address agent;
        address evaluator;
        bytes32 evidenceHash;
        uint8 score;
        string verdict;
        string metadataURI;
        uint64 createdAt;
    }

    uint256 public attestationCount;
    mapping(address => AgentProfile) public profiles;
    mapping(uint256 => Attestation) private attestations;
    mapping(address => uint256[]) private agentAttestations;
    mapping(bytes32 => bool) public evidenceUsed;

    event AgentRegistered(address indexed agent, string handle, string metadataURI);
    event AttestationCreated(
        uint256 indexed id,
        address indexed agent,
        address indexed evaluator,
        bytes32 evidenceHash,
        uint8 score,
        string verdict,
        string metadataURI
    );

    error InvalidAgent();
    error InvalidScore();
    error EmptyHandle();
    error EmptyVerdict();
    error EvidenceAlreadyUsed();

    function registerAgent(string calldata handle, string calldata metadataURI) external {
        if (bytes(handle).length == 0) revert EmptyHandle();
        profiles[msg.sender] = AgentProfile(handle, metadataURI, uint64(block.timestamp));
        emit AgentRegistered(msg.sender, handle, metadataURI);
    }

    function attest(
        address agent,
        bytes32 evidenceHash,
        uint8 score,
        string calldata verdict,
        string calldata metadataURI
    ) external returns (uint256 id) {
        if (agent == address(0)) revert InvalidAgent();
        if (score > 100) revert InvalidScore();
        if (bytes(verdict).length == 0) revert EmptyVerdict();
        if (evidenceUsed[evidenceHash]) revert EvidenceAlreadyUsed();

        id = ++attestationCount;
        evidenceUsed[evidenceHash] = true;
        attestations[id] = Attestation({
            agent: agent,
            evaluator: msg.sender,
            evidenceHash: evidenceHash,
            score: score,
            verdict: verdict,
            metadataURI: metadataURI,
            createdAt: uint64(block.timestamp)
        });
        agentAttestations[agent].push(id);

        emit AttestationCreated(id, agent, msg.sender, evidenceHash, score, verdict, metadataURI);
    }

    function getAttestation(uint256 id) external view returns (Attestation memory) {
        return attestations[id];
    }

    function getAgentAttestationIds(address agent) external view returns (uint256[] memory) {
        return agentAttestations[agent];
    }
}

