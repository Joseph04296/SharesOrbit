import { BrokerConsole } from '@/components/broker-console'

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await params
  return <BrokerConsole />
}
