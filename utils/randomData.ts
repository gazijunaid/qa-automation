export class RandomData {
  private static chars = 'abcdefghijklmnopqrstuvwxyz';
  private static nums  = '0123456789';

  static string(length: number = 8): string {
    return Array.from({ length }, () =>
      RandomData.chars[Math.floor(Math.random() * RandomData.chars.length)]
    ).join('');
  }

  static number(min: number = 1000, max: number = 9999): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  static email(): string {
    return `test_${RandomData.string(6)}_${Date.now()}@qatest.com`;
  }

  static username(): string {
    return `qa_user_${RandomData.string(5)}_${RandomData.number(100, 999)}`;
  }

  static firstName(): string {
    const names = ['Alice', 'Bob', 'Carol', 'David', 'Eve', 'Frank', 'Grace', 'Henry'];
    return names[Math.floor(Math.random() * names.length)];
  }

  static lastName(): string {
    const names = ['Smith', 'Jones', 'Brown', 'Wilson', 'Taylor', 'Davis', 'Clark', 'Moore'];
    return names[Math.floor(Math.random() * names.length)];
  }

  static password(length: number = 12): string {
    const upper   = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const special = '@#$!%*?&';
    const all     = RandomData.chars + upper + RandomData.nums + special;
    const pass = [
      upper[Math.floor(Math.random() * upper.length)],
      RandomData.nums[Math.floor(Math.random() * RandomData.nums.length)],
      special[Math.floor(Math.random() * special.length)],
      ...Array.from({ length: length - 3 }, () => all[Math.floor(Math.random() * all.length)]),
    ];
    return pass.sort(() => Math.random() - 0.5).join('');
  }

  static employeeId(): string {
    return `EMP${RandomData.number(10000, 99999)}`;
  }

  static phoneNumber(): string {
    return `+1${RandomData.number(2000000000, 9999999999)}`;
  }

  static date(daysFromNow: number = 7): string {
    const date = new Date();
    date.setDate(date.getDate() + daysFromNow);
    return date.toISOString().split('T')[0];
  }

  static pastDate(daysAgo: number = 30): string {
    return RandomData.date(-daysAgo);
  }
}
