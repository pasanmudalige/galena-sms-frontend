// Older API processes only send the class price in pending_enrollments.
export function pendingBalances(items, enrollments, payments) {
  const cents = (value) => Math.round(Number(value) * 100)
  return items.flatMap((item) => {
    const enrollment = enrollments.find((e) => e.id === item.enrollment_id)
    if (enrollment?.status && enrollment.status !== 'active') return []
    let balance = item.outstanding_amount
    if (balance == null || balance === '') {
      const payment = payments.find(
        (p) => p.enrollment_id === item.enrollment_id && p.month_year === item.month_year,
      )
      if (payment?.payment_status === 'paid') return []
      let fee
      if (enrollment?.custom_fee != null) fee = cents(enrollment.custom_fee)
      else if (enrollment?.card_type === 'free_card') return []
      else if (payment?.expected_amount != null) fee = cents(payment.expected_amount)
      else if (enrollment?.card_type && item.class?.class_fee != null) {
        fee = cents(item.class.class_fee)
        if (enrollment.card_type === 'half_card') fee = Math.round(fee / 2)
      }
      balance = (fee - cents(payment?.paid_amount ?? 0)) / 100
    }
    if (!Number.isFinite(Number(balance))) return [{ ...item, outstanding_amount: null }]
    return balance > 0 ? [{ ...item, outstanding_amount: Number(balance) }] : []
  })
}
