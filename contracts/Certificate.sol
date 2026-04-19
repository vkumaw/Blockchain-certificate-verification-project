// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Certificate {

    struct Cert {
        string name;
        string course;
        string hash;
        bool exists;
    }

    mapping(string => Cert) public certificates;
    mapping(address => uint) public balance;

    uint public issueGas = 10;
    uint public verifyGas = 5;

    constructor() {
        balance[msg.sender] = 100;
    }

    function addBalance(address user) public {
        balance[user] = 100;
    }

    function addCertificate(
        string memory id,
        string memory name,
        string memory course,
        string memory hash
    ) public {
        require(balance[msg.sender] >= issueGas, "Not enough gas");

        certificates[id] = Cert(name, course, hash, true);
        balance[msg.sender] -= issueGas;
    }

    // 🔥 FIXED HERE (removed view)
    function verifyCertificate(string memory id)
        public
        returns (bool, string memory, string memory)
    {
        require(balance[msg.sender] >= verifyGas, "Not enough gas");

        balance[msg.sender] -= verifyGas;

        if (certificates[id].exists) {
            Cert memory cert = certificates[id];
            return (true, cert.name, cert.course);
        }

        return (false, "", "");
    }

    function getBalance() public view returns (uint) {
        return balance[msg.sender];
    }
    uint public exportGas = 3;

function deductExportGas() public {
    require(balance[msg.sender] >= exportGas, "Not enough gas");
    balance[msg.sender] -= exportGas;
}
}