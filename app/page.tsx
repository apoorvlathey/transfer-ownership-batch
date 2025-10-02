"use client";

import { Container } from "@chakra-ui/react";
import MasterLayout from "@/components/MasterLayout";
import OwnershipTransferTool from "@/components/OwnershipTransferTool";

export const runtime = "nodejs";

export default function Home() {
  return (
    <MasterLayout hideConnectWalletBtn={false}>
      <Container maxW="container.xl" py={8}>
        <OwnershipTransferTool />
      </Container>
    </MasterLayout>
  );
}
