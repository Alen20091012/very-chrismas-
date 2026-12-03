import { z } from "zod";

export const roomSchema = z.object({
  name: z.string().trim().min(2, "Минимум 2 символа").max(80),
  organizerName: z.string().trim().min(1, "Укажите имя").max(60),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  budget: z.coerce.number().min(0, "Не меньше 0").max(1_000_000),
  currency: z.enum(["RUB", "USD", "EUR", "KZT", "BYN", "UAH"]),
  maxParticipants: z.coerce.number().int().min(3, "Минимум 3").max(200),
  exchangeDate: z.string().min(1, "Укажите дату"),
  registrationDeadline: z.string().min(1, "Укажите дату"),
  rules: z.string().trim().max(2000).optional().or(z.literal("")),
}).refine((v) => v.registrationDeadline <= v.exchangeDate, {
  path: ["registrationDeadline"], message: "Регистрация должна закончиться до обмена",
});
export type RoomInput = z.infer<typeof roomSchema>;

export const joinSchema = z.object({
  token: z.string().min(20).max(80),
  displayName: z.string().trim().min(1).max(60),
  wishes: z.string().max(1500).optional(), interests: z.string().max(800).optional(),
  hobbies: z.string().max(800).optional(), favoriteCategories: z.string().max(500).optional(),
  unwanted: z.string().max(800).optional(), giftIdeas: z.string().max(1500).optional(), extra: z.string().max(1000).optional(),
});
