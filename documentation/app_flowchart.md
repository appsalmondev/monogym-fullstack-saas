flowchart TD
  Start[Start] --> Login[User opens app]
  Login --> Auth{User authenticated?}
  Auth -- Yes --> Dashboard[Show dashboard]
  Auth -- No --> LoginError[Show error and go to login]
  Dashboard --> ClassesPage[Go to classes page]
  ClassesPage --> ClassList[Display available classes]
  ClassList --> BookAction[Select book]
  BookAction --> BookingAPI[Call api classes book]
  BookingAPI --> BookingCheck{Check capacity and conflicts?}
  BookingCheck -- OK --> BookingSuccess[Confirm booking]
  BookingCheck -- Fail --> BookingFail[Show booking error]
  Dashboard --> PaymentsPage[Go to payments page]
  PaymentsPage --> PaymentForm[Display payment form]
  PaymentForm --> PaymentAPI[Call api payments create intent]
  PaymentAPI --> PaymentStatus{Payment status accepted?}
  PaymentStatus -- Yes --> PaymentSuccess[Show payment success]
  PaymentStatus -- No --> PaymentFail[Show payment error]
  BookingSuccess --> End[End]
  BookingFail --> End
  PaymentSuccess --> End
  PaymentFail --> End