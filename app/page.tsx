"use client";

import { Center, Text } from "@chakra-ui/react";
import MasterLayout from "@/components/MasterLayout";

export const runtime = "nodejs";

export default function Home() {
  return (
    <MasterLayout hideConnectWalletBtn={false}>
      <Center flexDir={"column"} mt={"3rem"}>
        <Text fontWeight={"bold"} fontSize={"xl"}>
          Welcome!
        </Text>
      </Center>
    </MasterLayout>
  );
}
