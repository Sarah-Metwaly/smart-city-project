import { useQuery } from "@tanstack/react-query";
import { fetchAirQuality } from "../services/airQuality.api";

export function useAirQuality() {
  return useQuery({
    queryKey: ["air-quality"],
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchInterval: (query) => {
      const { dht11, mq135 } = query.state.data ?? {};
      return [
        dht11?.reported?.temperature, dht11?.reported?.humidity, dht11?.reported?.power,
        mq135?.reported?.aqi, mq135?.reported?.co2, mq135?.reported?.power,
      ].some((value) => value == null) ? 30_000 : false;
    },
    queryFn: fetchAirQuality
  });
}