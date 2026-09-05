"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Box,
  Button,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Text,
  Center,
  Spinner,
  Alert,
  AlertIcon,
  VStack,
  HStack,
  Badge,
  useToast,
  Progress,
  Flex,
} from "@chakra-ui/react";
import {
  useReadContracts,
  useSendCalls,
  useAccount,
  useWaitForCallsStatus,
} from "wagmi";
import { encodeFunctionData } from "viem";
import {
  CONTRACT_ADDRESSES,
  NEW_OWNER,
  OWNER_ABI,
  TRANSFER_OWNERSHIP_ABI,
  CHUNK_SIZE,
} from "@/constants";

interface ContractStatus {
  address: string;
  label: string;
  currentOwner: string | undefined;
  needsTransfer: boolean;
  isLoading: boolean;
  isOwnable: boolean;
  isOwnedByConnectedWallet: boolean;
  isOwnedByNewOwner: boolean;
  error?: string;
}

export default function OwnershipTransferTool() {
  const [isTransferring, setIsTransferring] = useState(false);
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const [currentBatch, setCurrentBatch] = useState(0);
  const [totalBatches, setTotalBatches] = useState(0);
  const [completedBatches, setCompletedBatches] = useState(0);
  const [isWaitingForConfirmation, setIsWaitingForConfirmation] =
    useState(false);
  const [originalTransferCount, setOriginalTransferCount] = useState(0);
  const [hasShownSuccessToast, setHasShownSuccessToast] = useState(false);
  const toast = useToast();
  const { address: connectedAddress } = useAccount();

  // Create contracts array for readContracts
  const contracts = CONTRACT_ADDRESSES.map((contract) => ({
    address: contract.address as `0x${string}`,
    abi: OWNER_ABI,
    functionName: "owner" as const,
  }));

  // Read ownership for all contracts
  const {
    data: ownershipData,
    isLoading: isReadingOwnership,
    error: readError,
    isSuccess,
    isError,
    refetch: refetchOwnership,
  } = useReadContracts({
    contracts,
    query: {
      retry: 1, // Only retry once to avoid infinite loading
      retryDelay: 2000, // 2 second delay between retries
    },
  });

  // Set a timeout to handle stuck loading states
  useEffect(() => {
    if (isReadingOwnership) {
      const timer = setTimeout(() => {
        console.log("⏰ Loading timeout reached - marking as timeout");
        setLoadingTimeout(true);
      }, 5000); // 5 second timeout - more aggressive

      return () => {
        console.log("⏰ Clearing loading timeout timer");
        clearTimeout(timer);
      };
    } else {
      console.log("⏰ Not loading - resetting timeout");
      setLoadingTimeout(false);
    }
  }, [isReadingOwnership, loadingTimeout]);

  // Process the ownership data
  const contractStatuses: ContractStatus[] = useMemo(() => {
    const statuses = CONTRACT_ADDRESSES.map((contract, index) => {
      const result = ownershipData?.[index];
      const currentOwner = result?.result as string | undefined;
      const hasError = !!result?.error;

      // Handle loading timeout - if we've been loading too long, treat as not ownable
      const isActuallyLoading = isReadingOwnership && !loadingTimeout;

      // More aggressive timeout for individual contracts - if no result after 5 seconds, treat as not ownable
      const hasTimedOut = isReadingOwnership && !result && !hasError;
      const isOwnable =
        !isActuallyLoading &&
        !hasTimedOut &&
        !hasError &&
        currentOwner !== undefined;
      const isOwnedByConnectedWallet = Boolean(
        isOwnable &&
          connectedAddress &&
          currentOwner?.toLowerCase() === connectedAddress.toLowerCase()
      );
      const isOwnedByNewOwner = Boolean(
        isOwnable && currentOwner?.toLowerCase() === NEW_OWNER.toLowerCase()
      );
      const needsTransfer = Boolean(
        isOwnable &&
          isOwnedByConnectedWallet &&
          currentOwner?.toLowerCase() !== NEW_OWNER.toLowerCase()
      );

      const status = {
        address: contract.address,
        label: contract.label,
        currentOwner,
        needsTransfer,
        isLoading: isActuallyLoading,
        isOwnable,
        isOwnedByConnectedWallet,
        isOwnedByNewOwner,
        error: !isActuallyLoading && hasError ? "Not ownable" : undefined,
      };

      return status;
    });

    return statuses;
  }, [ownershipData, isReadingOwnership, loadingTimeout, connectedAddress]);

  // Sort contracts: needs transfer → owned by new owner → owned by connected wallet → owned by others → not ownable
  const sortedContractStatuses = useMemo(() => {
    return [...contractStatuses].sort((a, b) => {
      // First: needs transfer (owned by connected wallet)
      if (a.needsTransfer && !b.needsTransfer) return -1;
      if (!a.needsTransfer && b.needsTransfer) return 1;

      // Second: owned by new owner (correct owner)
      if (a.isOwnedByNewOwner && !b.isOwnedByNewOwner) return -1;
      if (!a.isOwnedByNewOwner && b.isOwnedByNewOwner) return 1;

      // Third: owned by connected wallet but already correct owner
      if (
        a.isOwnedByConnectedWallet &&
        !a.needsTransfer &&
        !a.isOwnedByNewOwner &&
        !b.isOwnedByConnectedWallet
      )
        return -1;
      if (
        !a.isOwnedByConnectedWallet &&
        b.isOwnedByConnectedWallet &&
        !b.needsTransfer &&
        !b.isOwnedByNewOwner
      )
        return 1;

      // Fourth: owned by others (ownable but not by connected wallet or new owner)
      if (
        a.isOwnable &&
        !a.isOwnedByConnectedWallet &&
        !a.isOwnedByNewOwner &&
        !b.isOwnable
      )
        return -1;
      if (
        !a.isOwnable &&
        b.isOwnable &&
        !b.isOwnedByConnectedWallet &&
        !b.isOwnedByNewOwner
      )
        return 1;

      // Fifth: not ownable
      if (!a.isOwnable && b.isOwnable) return 1;
      if (a.isOwnable && !b.isOwnable) return -1;

      return 0;
    });
  }, [contractStatuses]);

  // Filter contracts that need transfer
  const contractsToTransfer = contractStatuses.filter(
    (status) => status.needsTransfer && status.isOwnable
  );

  // Function to chunk contracts into groups of CHUNK_SIZE
  const chunkContracts = (
    contracts: ContractStatus[],
    chunkSize: number = CHUNK_SIZE
  ) => {
    const chunks = [];
    for (let i = 0; i < contracts.length; i += chunkSize) {
      chunks.push(contracts.slice(i, i + chunkSize));
    }
    return chunks;
  };

  // Create chunks of contracts to transfer
  const contractChunks = useMemo(() => {
    return chunkContracts(contractsToTransfer, CHUNK_SIZE);
  }, [contractsToTransfer]);

  // Send batch calls
  const { sendCalls, isPending: isSendingCalls } = useSendCalls({
    mutation: {
      onError: (error) => {
        toast({
          title: "Transfer Failed",
          description: error.message,
          status: "error",
          duration: 5000,
          isClosable: true,
        });
        setIsTransferring(false);
      },
    },
  });

  const handleBatchTransfer = async () => {
    if (contractsToTransfer.length === 0) {
      toast({
        title: "No Transfers Needed",
        description: "All contracts already have the correct owner",
        status: "info",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setIsTransferring(true);
    setTotalBatches(contractChunks.length);
    setCompletedBatches(0);
    setCurrentBatch(0);
    setIsWaitingForConfirmation(false);
    setOriginalTransferCount(contractsToTransfer.length);
    setHasShownSuccessToast(false);

    try {
      // Show initial transfer toast
      toast({
        title: "Starting Transfer Process",
        description: `Processing ${contractsToTransfer.length} contracts in ${
          contractChunks.length
        } batch${
          contractChunks.length > 1 ? "es" : ""
        }. Please confirm each batch in your wallet.`,
        status: "info",
        duration: 4000,
        isClosable: true,
      });

      // Process each chunk sequentially
      for (let i = 0; i < contractChunks.length; i++) {
        setCurrentBatch(i + 1);

        const chunk = contractChunks[i];
        const chunkCalls = chunk.map((status) => ({
          to: status.address as `0x${string}`,
          data: encodeTransferOwnership(NEW_OWNER),
        }));

        // Send calls for this chunk
        await sendCalls({
          calls: chunkCalls,
        });

        setCompletedBatches(i + 1);
      }

      // All batches have been submitted to wallet, now wait for blockchain confirmation
      console.log(
        "✅ All batches submitted to wallet, starting blockchain confirmation polling"
      );

      // Show confirmation toast and start waiting for confirmation
      toast({
        title: "Transactions Submitted",
        description: `Successfully submitted ${
          contractsToTransfer.length
        } ownership transfers across ${contractChunks.length} batch${
          contractChunks.length > 1 ? "es" : ""
        }. Waiting for blockchain confirmation...`,
        status: "info",
        duration: 5000,
        isClosable: true,
      });

      // Start waiting for confirmation
      setIsWaitingForConfirmation(true);
    } catch (error) {
      console.error("Transfer error:", error);
      toast({
        title: "Transfer Failed",
        description: `Failed at batch ${currentBatch}. ${
          error instanceof Error ? error.message : String(error)
        }`,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsTransferring(false);
      setCurrentBatch(0);
    }
  };

  // Function to encode transferOwnership call using viem
  function encodeTransferOwnership(newOwner: string): `0x${string}` {
    return encodeFunctionData({
      abi: TRANSFER_OWNERSHIP_ABI,
      functionName: "transferOwnership",
      args: [newOwner as `0x${string}`],
    });
  }

  // Poll for ownership changes after all batches are submitted
  useEffect(() => {
    if (
      isWaitingForConfirmation &&
      completedBatches === totalBatches &&
      totalBatches > 0
    ) {
      // Function to check if all expected ownership changes have occurred
      const checkOwnershipChanges = (
        expectedChanges: ContractStatus[]
      ): boolean => {
        return expectedChanges.every((expectedContract) => {
          const currentStatus = contractStatuses.find(
            (status) => status.address === expectedContract.address
          );
          return currentStatus?.isOwnedByNewOwner === true;
        });
      };

      const pollForChanges = async () => {
        const maxAttempts = 15; // 30 seconds with 2-second intervals
        let attempts = 0;

        const poll = async () => {
          attempts++;
          console.log(`🔄 Polling attempt ${attempts}/${maxAttempts}`);

          // Refetch ownership data
          await refetchOwnership();

          // Wait a bit for data to update
          setTimeout(() => {
            if (
              checkOwnershipChanges(contractsToTransfer) &&
              !hasShownSuccessToast
            ) {
              console.log("✅ All ownership changes confirmed on-chain");

              // Show success toast only once
              toast({
                title: "Transfer Successful",
                description:
                  "All ownership transfers have been confirmed on-chain.",
                status: "success",
                duration: 5000,
                isClosable: true,
              });

              // Mark that we've shown the success toast
              setHasShownSuccessToast(true);

              // Reset states
              setIsWaitingForConfirmation(false);
              setIsTransferring(false);
              setCurrentBatch(0);
              return;
            }

            if (attempts >= maxAttempts && !hasShownSuccessToast) {
              console.log("⏰ Polling timeout reached");

              // Show partial success toast only once
              toast({
                title: "Transfer Partially Complete",
                description:
                  "Some ownership transfers may still be processing. Please check the table for current status.",
                status: "warning",
                duration: 5000,
                isClosable: true,
              });

              // Mark that we've shown a toast
              setHasShownSuccessToast(true);

              // Reset states
              setIsWaitingForConfirmation(false);
              setIsTransferring(false);
              setCurrentBatch(0);
              return;
            }

            // Continue polling
            setTimeout(poll, 2000);
          }, 500);
        };

        poll();
      };

      pollForChanges();
    }
  }, [
    isWaitingForConfirmation,
    completedBatches,
    totalBatches,
    contractsToTransfer,
    contractStatuses,
    refetchOwnership,
    toast,
    hasShownSuccessToast,
  ]);

  const getStatusIcon = (status: ContractStatus) => {
    if (status.isLoading) return <Spinner size="sm" />;
    if (!status.isOwnable) return "🚫";
    if (status.needsTransfer) return "🔄";
    if (status.isOwnedByNewOwner) return "✅";
    if (status.isOwnedByConnectedWallet && !status.needsTransfer) return "✅";
    return "👤";
  };

  const getStatusText = (status: ContractStatus) => {
    if (status.isLoading) return "Loading...";
    if (!status.isOwnable) return "Not Ownable";
    if (status.needsTransfer) return "Needs Transfer";
    if (status.isOwnedByNewOwner) return "Correct Owner";
    if (status.isOwnedByConnectedWallet && !status.needsTransfer)
      return "Correct Owner";
    return "Owned by Others";
  };

  const getStatusColor = (status: ContractStatus) => {
    if (status.isLoading) return "gray";
    if (!status.isOwnable) return "purple";
    if (status.needsTransfer) return "orange";
    if (status.isOwnedByNewOwner) return "green";
    if (status.isOwnedByConnectedWallet) return "green";
    return "blue";
  };

  return (
    <VStack spacing={6} align="stretch">
      {/* Progress Bar */}
      <Box>
        <Flex justify="space-between" align="center" mb={2}>
          <Text fontSize="sm" fontWeight="medium" color="gray.600">
            Transfer Progress
          </Text>
          <Text fontSize="sm" color="gray.600">
            {
              contractStatuses.filter(
                (s) =>
                  (s.isOwnedByConnectedWallet &&
                    !s.needsTransfer &&
                    !s.isLoading) ||
                  (s.isOwnedByNewOwner && !s.isLoading)
              ).length
            }{" "}
            /{" "}
            {
              contractStatuses.filter(
                (s) =>
                  (s.isOwnedByConnectedWallet && !s.isLoading) ||
                  (s.isOwnedByNewOwner && !s.isLoading)
              ).length
            }{" "}
            completed
          </Text>
        </Flex>
        <Progress
          value={
            contractStatuses.filter(
              (s) =>
                (s.isOwnedByConnectedWallet && !s.isLoading) ||
                (s.isOwnedByNewOwner && !s.isLoading)
            ).length > 0
              ? (contractStatuses.filter(
                  (s) =>
                    ((s.isOwnedByConnectedWallet && !s.needsTransfer) ||
                      s.isOwnedByNewOwner) &&
                    !s.isLoading
                ).length /
                  contractStatuses.filter(
                    (s) =>
                      (s.isOwnedByConnectedWallet && !s.isLoading) ||
                      (s.isOwnedByNewOwner && !s.isLoading)
                  ).length) *
                100
              : 0
          }
          colorScheme="green"
          size="lg"
          borderRadius="md"
          bg="gray.100"
        />
        <Flex justify="space-between" mt={2}>
          <Text fontSize="xs" color="green.600">
            ✅ Correct Owner:{" "}
            {
              contractStatuses.filter(
                (s) =>
                  ((s.isOwnedByConnectedWallet && !s.needsTransfer) ||
                    s.isOwnedByNewOwner) &&
                  !s.isLoading
              ).length
            }
          </Text>
          <Text fontSize="xs" color="orange.600">
            🔄 Needs Transfer: {contractsToTransfer.length}
          </Text>
        </Flex>

        {/* Batch Progress */}
        {isTransferring && totalBatches > 0 && (
          <Box mt={4} p={3} bg="blue.50" borderRadius="md">
            <Flex justify="space-between" align="center" mb={2}>
              <Text fontSize="sm" fontWeight="medium" color="blue.700">
                Batch Progress
              </Text>
              <Text fontSize="sm" color="blue.600">
                {completedBatches} / {totalBatches} batches completed
              </Text>
            </Flex>
            <Progress
              value={
                totalBatches > 0 ? (completedBatches / totalBatches) * 100 : 0
              }
              colorScheme="blue"
              size="md"
              borderRadius="md"
              bg="blue.100"
            />
            {currentBatch > 0 && (
              <Text fontSize="xs" color="blue.600" mt={1}>
                Currently processing batch {currentBatch} of {totalBatches}
              </Text>
            )}
          </Box>
        )}

        {/* Blockchain Confirmation Progress */}
        {isWaitingForConfirmation && (
          <Box mt={4} p={3} bg="green.50" borderRadius="md">
            <Flex justify="space-between" align="center" mb={2}>
              <Text fontSize="sm" fontWeight="medium" color="green.700">
                Confirming on Blockchain
              </Text>
              <Text fontSize="sm" color="green.600">
                {completedBatches} / {totalBatches} batches submitted
              </Text>
            </Flex>
            <Progress
              value={100}
              colorScheme="green"
              size="md"
              borderRadius="md"
              bg="green.100"
              isIndeterminate
            />
            <Text fontSize="xs" color="green.600" mt={1}>
              Waiting for blockchain confirmation... This may take up to 30
              seconds.
            </Text>
          </Box>
        )}
      </Box>

      {/* Transfer Button */}
      <Center>
        <Button
          colorScheme="blue"
          size="lg"
          onClick={handleBatchTransfer}
          isLoading={
            isTransferring || isSendingCalls || isWaitingForConfirmation
          }
          loadingText={
            isWaitingForConfirmation
              ? "Confirming on Blockchain..."
              : isTransferring
              ? `Processing Batch ${currentBatch}/${totalBatches}...`
              : "Transferring..."
          }
          isDisabled={
            contractsToTransfer.length === 0 ||
            isReadingOwnership ||
            !connectedAddress
          }
        >
          {!connectedAddress
            ? "Connect Wallet to Transfer"
            : contractsToTransfer.length > CHUNK_SIZE
            ? `Transfer Ownerships (${contractsToTransfer.length} contracts in ${contractChunks.length} batches)`
            : `Transfer Ownerships Batch (${contractsToTransfer.length} contracts)`}
        </Button>
      </Center>

      {/* Additional Info */}
      <Box p={4} bg="gray.50" borderRadius="md">
        <Text fontSize="sm" color="gray.600">
          <strong>Connected Wallet:</strong>{" "}
          {connectedAddress || "Not connected"}
        </Text>
        <Text fontSize="sm" color="gray.600">
          <strong>New Owner:</strong> {NEW_OWNER}
        </Text>
        <Text fontSize="sm" color="gray.600" mt={2}>
          This tool will transfer ownership of {contractsToTransfer.length}{" "}
          contracts owned by your connected wallet.
          {contractsToTransfer.length > CHUNK_SIZE && (
            <>
              {" "}
              Due to wallet limitations, transfers will be split into{" "}
              {contractChunks.length} batches of maximum {CHUNK_SIZE} contracts
              each. You&apos;ll need to confirm each batch in your wallet.
            </>
          )}
        </Text>
        {!connectedAddress && (
          <Text fontSize="sm" color="red.600" mt={2}>
            ⚠️ Please connect your wallet to see which contracts you can
            transfer.
          </Text>
        )}
      </Box>

      {/* Status Summary */}
      <HStack justify="center" spacing={4} wrap="wrap">
        <Badge colorScheme="green">
          ✅ Correct:{" "}
          {
            contractStatuses.filter(
              (s) =>
                ((s.isOwnedByConnectedWallet && !s.needsTransfer) ||
                  s.isOwnedByNewOwner) &&
                !s.isLoading
            ).length
          }
        </Badge>
        <Badge colorScheme="orange">
          🔄 Needs Transfer: {contractsToTransfer.length}
        </Badge>
        {contractsToTransfer.length > CHUNK_SIZE && (
          <Badge colorScheme="cyan">📦 Batches: {contractChunks.length}</Badge>
        )}
        <Badge colorScheme="blue">
          👤 Owned by Others:{" "}
          {
            contractStatuses.filter(
              (s) =>
                s.isOwnable &&
                !s.isOwnedByConnectedWallet &&
                !s.isOwnedByNewOwner &&
                !s.isLoading
            ).length
          }
        </Badge>
        <Badge colorScheme="purple">
          🚫 Not Ownable:{" "}
          {contractStatuses.filter((s) => !s.isOwnable && !s.isLoading).length}
        </Badge>
      </HStack>

      {/* Error Alert */}
      {readError && (
        <Alert status="error">
          <AlertIcon />
          Error reading contract data: {readError.message}
        </Alert>
      )}

      {/* Loading Timeout Alert */}
      {loadingTimeout && isReadingOwnership && (
        <Alert status="warning">
          <AlertIcon />
          Some contracts are taking longer than expected to load. They may not
          be ownable.
        </Alert>
      )}

      {/* Contract Status Table */}
      <Box overflowX="auto">
        <Table variant="simple" size="sm">
          <Thead>
            <Tr>
              <Th>Contract Label</Th>
              <Th>Address</Th>
              <Th>Current Owner</Th>
              <Th>Status</Th>
              <Th>Action Needed</Th>
            </Tr>
          </Thead>
          <Tbody>
            {sortedContractStatuses.map((status, index) => (
              <Tr key={status.address}>
                <Td>
                  <Text fontWeight="semibold" fontSize="sm">
                    {status.label}
                  </Text>
                </Td>
                <Td>
                  <Text fontFamily="mono" fontSize="xs">
                    {status.address}
                  </Text>
                </Td>
                <Td>
                  <Text fontFamily="mono" fontSize="xs">
                    {status.currentOwner ||
                      (status.isOwnable ? "Loading..." : "N/A")}
                  </Text>
                </Td>
                <Td>
                  <HStack>
                    <Text>{getStatusIcon(status)}</Text>
                    <Badge colorScheme={getStatusColor(status)}>
                      {getStatusText(status)}
                    </Badge>
                  </HStack>
                </Td>
                <Td>
                  {status.isLoading ? (
                    <Text color="gray.500" fontSize="xs">
                      Checking...
                    </Text>
                  ) : !status.isOwnable ? (
                    <Text color="purple.500" fontSize="xs">
                      Not ownable
                    </Text>
                  ) : status.needsTransfer ? (
                    <Text color="orange.500" fontSize="xs">
                      Include in batch
                    </Text>
                  ) : status.isOwnedByNewOwner ? (
                    <Text color="green.500" fontSize="xs">
                      No action needed
                    </Text>
                  ) : status.isOwnedByConnectedWallet ? (
                    <Text color="green.500" fontSize="xs">
                      No action needed
                    </Text>
                  ) : (
                    <Text color="blue.500" fontSize="xs">
                      Not owned by you
                    </Text>
                  )}
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>
    </VStack>
  );
}
