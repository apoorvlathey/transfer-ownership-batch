import { Hex } from "viem";

// Contract addresses to transfer ownership for
export const CONTRACT_ADDRESSES: {
  address: Hex;
  label: string;
}[] = [
  {
    address: "0x4e7cb1e6800a7b297b38bddcecaf9ca5b6616fdc",
    label: "PositionManager (1.2)",
  },
  {
    address: "0xb4a535b9d35851972736495cc52fbfdacf32e5dc",
    label: "AnyPositionManager",
  },
  {
    address: "0xe2ef58a54ee79dac0d4a130ea58b340124df9438",
    label: "Flaunch (1.2)",
  },
  {
    address: "0x71cc1151146f1425ed2f3151fd2b0051e5e743fb",
    label: "AnyFlaunch",
  },
  {
    address: "0xe8F624a3fD5b3aE3914BAAc21F9fD636259F57F2",
    label: "MarketCappedPrice (1.1 & Any)",
  },
  {
    address: "0x8FCedC6bf6bd2691CA9efd9E41Ff01ef325585e0",
    label: "StaticFeeCalculator",
  },
  {
    address: "0x48092BCEde7135Cc73753acC3cA050086a19970e",
    label: "HypeFeeCalculator",
  },
  {
    address: "0x7c1A3Eb8d3Eb166B333b3a9bD40C5CA03931eB34",
    label: "TrustedSignerFeeCalculator",
  },
  {
    address: "0x312706b6599bb406cb21a91c3314ec7883b014a1",
    label: "FlaunchZap",
  },
  {
    address: "0x6f2fa01a05ff8b6efbfefd91a3b85aaf19265a00",
    label: "BidWall (1.1 & Any)",
  },
  {
    address: "0x7922c1ead7c5825fb52ed6b14f397d064508acbe",
    label: "FairLaunch (1.1 & Any)",
  },
  {
    address: "0x08D9f2512da858fB9DbEaFb62EE9F5F5a3519367",
    label: "Memecoin Implementation",
  },
  {
    address: "0x89ac06abf75752c961f6b3b44b699ec03f5f123c",
    label: "Memecoin Treasury Implementation",
  },
  {
    address: "0x73e27908b7d35a9251a54799a8ef4c17e4ed9ff9",
    label: "FeeEscrow",
  },
  {
    address: "0xd3d9047cabe3346c70b510435866565176e8ce12",
    label: "ReferralEscrow",
  },
  {
    address: "0xB8ed7Dcc436F646999C5A2C8546b9b0ED51CcD01",
    label: "PoolSwap",
  },
  {
    address: "0xe028c8b7b79f1cb9a7a01fb9245f5b4309d9ce85",
    label: "MerkleAirdrop",
  },
  {
    address: "0xd2e80cacff9abf8b26225e6ca1cab79e8184d0c8",
    label: "FlaunchFeeExemption",
  },
  {
    address: "0x1f6166306d8e5075bc6bc490187e4705d1b35001",
    label: "ProtocolFeeRecipient",
  },
  {
    address: "0x556f0b1173d9191568bee6a46ced2f2061a2158b",
    label: "WhitelistFairLaunch",
  },
  {
    address: "0xb20a36c02cf2b9ba07422528a1401cc5fcbfa67a",
    label: "WhitelistPoolSwap",
  },
  {
    address: "0x9A7059cA00dA92843906Cb4bCa1D005cE848AFdC",
    label: "PositionManager",
  },
  {
    address: "0x24347e0dd16357059abfc1b321df354873552fdc",
    label: "PositionManager (1.1)",
  },
  {
    address: "0x7D375C9133721083DF7b7e5Cb0Ed8Fc78862dfe3",
    label: "Flaunch",
  },
  {
    address: "0x96be8ff5e244294a34bfa507a39190dc7a839baa",
    label: "Flaunch (1.1)",
  },
  {
    address: "0xa2107050ACEf4809c88Ab744F8e667605db5ACDB",
    label: "BidWall",
  },
  {
    address: "0x227Fc288aC56E169f2BfEA82e07F8635054d4136",
    label: "FairLaunch",
  },
  {
    address: "0xd2f3c6185e06925dcbe794c6574315b2202e9ccd",
    label: "TreasuryManagerFactory",
  },
  {
    address: "0x17E02501dE3e420347e7C5fCAe3AD787C5aea690",
    label: "RevenueManager",
  },
  {
    address: "0xf72dcdee692c188de6b14c6213e849982e04069b",
    label: "AddressFeeSplitManager",
  },
  {
    address: "0xc98a11e6292bbafb8f55e09a3eef44ba1410a142",
    label: "ERC721OwnerFeeSplitManager",
  },
  {
    address: "0x8Ea4074c38cA7a596C740DD9E9D7122ea8E78c3c",
    label: "StakingManager",
  },
  {
    address: "0x551aeD820CAfaca2f9cD1C637AAc076D05a03AC2",
    label: "ClosedPermissions",
  },
  {
    address: "0xe8691E8f576A98c41EBB5E984207d4F51386621f",
    label: "WhitelistedPermissions",
  },
  {
    address: "0xb4955a396ef07c124a59164c30d63e96a103a98b",
    label: "TokenImporter",
  },
  {
    address: "0x2874f9a30348acaaad55d74b0bec9c18f04b471a",
    label: "ClankerWorldVerifier",
  },
  {
    address: "0x6428b5C4da36ecB070aBdcB5E1939244A3cC7fb5",
    label: "Doppler Verifier",
  },
  {
    address: "0x50dc65c192cdf72dabd3c5e48eb77aeee3797d99",
    label: "MockERC20Factory",
  },
  {
    address: "0x66b1bd31736e89c04241029afbddc781b3f5dcf9",
    label: "MockERC20Verifier",
  },
  {
    address: "0x6582d2bc6a7eba3b40bdf46b3868fc7ec2ff96ec",
    label: "Virtuals Verifier",
  },
  {
    address: "0xfde5b79e3e2814edd5f91e8694ae400954d9cfaa",
    label: "WhitelistVerifier",
  },
  {
    address: "0x05a5763e9199b88bb591c6b112d0424b2cd7a99e",
    label: "ZoraVerifier",
  },
  {
    address: "0xe1cfA7B6B47A31448E27DB6d2EE98D671d852275",
    label: "TreasuryActionManager",
  },
  {
    address: "0xc5299fb5c8ccad97fb74f9f346337d9e00c319ca",
    label: "TreasuryActionManager (1.1 & Any)",
  },
  {
    address: "0xb480B22fE3a802526c2C2533535ddB8DA6694Aec",
    label: "BuyBackAction",
  },
  {
    address: "0xe8c3A9428aA97A8Cef5DF45af7d6Af7d553dd92c",
    label: "BurnTokensAction",
  },
  {
    address: "0xee3e0deb18adf481dfbacecb16637bb7f5099a25",
    label: "ClaimFeesAction",
  },
  {
    address: "0xb64dc486bb840277743f851b37dd72044469012e",
    label: "DistributeAction",
  },
  {
    address: "0xCc4B78FBACFD16b0beFd742b163185f9671d01A6",
    label: "Notifier",
  },
  {
    address: "0x09ffcaf79b71dda92b94fa12989139bbe09c8ace",
    label: "Notifier (1.1)",
  },
  {
    address: "0x148f99faebdc1693797501738ef806ee2efb12b9",
    label: "Notifier (1.2)",
  },
  {
    address: "0xe8c676207d770cf33a88d0246485ec4639690f83",
    label: "Notifier (Any)",
  },
  {
    address: "0x9fa6c64c5fe954f7da1832dc190bbabc0c234989",
    label: "IndexerSubscriber",
  },
  {
    address: "0xf094fb0e31fdaed94cb02a913123c0e7040dd375",
    label: "BuyBackAndBurnFlay",
  },
  {
    address: "0x66f079a9fbc697b56d35d350e68fcd26fd4bc954",
    label: "FlayBurner",
  },
];

// Current owner address (the one we're transferring from)
export const CURRENT_OWNER = "0x498E93Bc04955fCBAC04BCF1a3BA792f01Dbaa96";

// New owner address (the one we're transferring to)
export const NEW_OWNER = "0xdffFF8E2f8D94679F87940729a4CA9a94F241e46";
// export const NEW_OWNER = "0xb06a64615842CbA9b3Bdb7e6F726F3a5BD20daC2";

// Batch transfer chunk size
export const CHUNK_SIZE = 10;

// Ownable owner function ABI
export const OWNER_ABI = [
  {
    inputs: [],
    name: "owner",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

// Ownable transferOwnership function ABI
export const TRANSFER_OWNERSHIP_ABI = [
  {
    inputs: [{ internalType: "address", name: "newOwner", type: "address" }],
    name: "transferOwnership",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;
