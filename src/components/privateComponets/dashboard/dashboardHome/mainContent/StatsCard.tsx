import {
  BagIcon,
  EyeIcon,
  ShoppingCartIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { StatCard } from "../../shared/StatCard";
import type { StatCardData } from "../../shared/StatCard";
import { useEffect, useState } from "react";
import supabase from "../../../../../lib/supabase";

interface DashboardStats {
  totalSales: number;
  totalOrders: number;
  totalNewCustomers: number;
  averageOrdersPerDay: number;
}

interface StatsCardProps {
  selectedRange?: string;
}

const initialStats: StatCardData[] = [
  {
    label: "Total Sales",
    value: "₦0",
    change: "0%",
    color: "#FFC329",
    icon: BagIcon as Icon,
    sparkData: [0, 2, 1, 5, 4, 8, 7],
    gradientId: "sparkSalesHome",
  },
  {
    label: "Total Orders",
    value: "0",
    change: "0%",
    color: "#20D985",
    icon: ShoppingCartIcon as Icon,
    sparkData: [0, 1, 3, 2, 6, 5, 9],
    gradientId: "sparkOrdersHome",
  },
  {
    label: "New Customers",
    value: "0",
    change: "0%",
    color: "#2494FF",
    icon: UsersThreeIcon as Icon,
    sparkData: [0, 2, 1, 4, 3, 7, 8],
    gradientId: "sparkCustomersHome",
  },
  {
    label: "Average Orders",
    value: "0",
    change: "0%",
    color: "#FF941C",
    icon: EyeIcon as Icon,
    sparkData: [0, 3, 2, 5, 4, 7, 10],
    gradientId: "sparkViewsHome",
  },
];

export default function StatsCard({ selectedRange = "this_week" }: StatsCardProps) {
  const [statsData, setStatsData] = useState<DashboardStats>({
    totalSales: 0,
    totalOrders: 0,
    totalNewCustomers: 0,
    averageOrdersPerDay: 0,
  });

  useEffect(() => {
    async function fetchStats() {
      try {
        const period = selectedRange;

        const [
          salesResult,
          ordersResult,
          customersResult,
          averageResult,
        ] = await Promise.all([
          supabase.rpc("get_sales_summary", { p_period: period }),
          supabase.rpc("get_total_orders", { p_period: period }),
          supabase.rpc("get_total_new_customers", { p_period: period }),
          supabase.rpc("get_average_orders", { p_period: period }),
        ]);

        const results = [
          salesResult,
          ordersResult,
          customersResult,
          averageResult,
        ];

        const failedResult = results.find((result) => result.error);
        if (failedResult) {
          console.error("Error fetching dashboard stats:", failedResult.error);
          return;
        }

        const salesSummary = salesResult.data?.[0];

        setStatsData({
          totalSales: Number(salesSummary?.total_sales ?? 0),
          totalOrders: Number(ordersResult.data ?? 0),
          totalNewCustomers: Number(customersResult.data ?? 0),
          averageOrdersPerDay: Number(averageResult.data ?? 0),
        });
      } catch (err) {
        console.error("Failed to load dashboard stats:", err);
      }
    }

    fetchStats();
  }, [selectedRange]);

  const cards: StatCardData[] = [
    {
      ...initialStats[0],
      value: `₦${statsData.totalSales.toLocaleString()}`,
    },
    {
      ...initialStats[1],
      value: statsData.totalOrders.toLocaleString(),
    },
    {
      ...initialStats[2],
      value: statsData.totalNewCustomers.toLocaleString(),
    },
    {
      ...initialStats[3],
      value: statsData.averageOrdersPerDay.toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }),
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
      {cards.map((stat) => (
        <StatCard key={stat.gradientId} {...stat} />
      ))}
    </div>
  );
}
