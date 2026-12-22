import { Platform, StatusBar, StyleSheet } from "react-native";

export const GREEN = "#087A45";
export const DARK = "#14532D";
export const BG = "#F4F7F5";
export const WHITE = "#FFFFFF";

// Hauteur de la barre d'état Android (0 sur iOS, géré par SafeAreaView)
export const STATUS_BAR_HEIGHT =
  Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0;


export const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  container: { paddingBottom: 48 },

  header: {
    backgroundColor: GREEN,
    paddingHorizontal: 22,
    paddingTop: 22 + STATUS_BAR_HEIGHT,
    paddingBottom: 30,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  logo: {
    width: 48, height: 48, borderRadius: 15,
    backgroundColor: WHITE, alignItems: "center", justifyContent: "center"
  },
  logoText: { color: GREEN, fontSize: 32, fontWeight: "900" },
  brand: { color: WHITE, fontSize: 25, fontWeight: "800" },
  tagline: { color: "#D7F0E2", fontSize: 12, marginTop: 2 },
  headerNote: { color: "#D7F0E2", marginTop: 28, fontSize: 13, fontWeight: "600" },
  headerTitle: {
    color: WHITE, fontSize: 25, fontWeight: "800",
    lineHeight: 32, marginTop: 7, maxWidth: 320
  },
  section: { paddingHorizontal: 18, paddingTop: 24 },
  sectionTitle: { fontSize: 19, color: "#17251D", fontWeight: "800" },
  muted: { color: "#6F7D74", fontSize: 13, marginTop: 5 },
  search: {
    backgroundColor: WHITE, borderWidth: 1, borderColor: "#DFE8E2",
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    marginTop: 14, color: "#17251D"
  },
  marketList: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  marketChip: {
    backgroundColor: WHITE, borderColor: "#DFE8E2",
    borderWidth: 1, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8
  },
  marketChipActive: { backgroundColor: "#E0F3E8", borderColor: GREEN },
  marketText: { color: "#526158", fontSize: 12, fontWeight: "600" },
  marketTextActive: { color: GREEN },
  selected: { color: GREEN, fontSize: 12, fontWeight: "700", marginTop: 12 },
  actionCard: {
    backgroundColor: WHITE, borderRadius: 16, padding: 16,
    marginTop: 11, flexDirection: "row", alignItems: "center",
    borderWidth: 1, borderColor: "#E7EEE9"
  },
  featureCard: {
    backgroundColor: WHITE, borderRadius: 16, padding: 16,
    marginTop: 11, flexDirection: "row", alignItems: "center",
    borderWidth: 1, borderColor: "#E7EEE9"
  },
  actionIcon: { fontSize: 26, width: 42 },
  actionTitle: { color: "#17251D", fontWeight: "800", fontSize: 16 },
  chevron: { color: GREEN, fontSize: 28, paddingLeft: 8 },
  stepCard: {
    flexDirection: "row", alignItems: "center", backgroundColor: WHITE,
    borderRadius: 14, padding: 14, marginTop: 10, borderWidth: 1, borderColor: "#E7EEE9"
  },
  stepNum: {
    width: 30, height: 30, borderRadius: 15, backgroundColor: GREEN,
    alignItems: "center", justifyContent: "center", marginRight: 12
  },
  stepNumText: { color: WHITE, fontWeight: "900" },
  stepCardText: { flex: 1, color: "#17251D", fontSize: 14 },
  footer: { alignItems: "center", paddingHorizontal: 24, paddingTop: 30 },
  footerBrand: { color: GREEN, fontWeight: "900", fontSize: 18 },
  footerText: { color: "#7B8980", fontSize: 11, marginTop: 5, textAlign: "center" },
  footerLinks: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  footerLink: { color: GREEN, fontSize: 12, fontWeight: "700" },

  body: { paddingHorizontal: 18, paddingTop: 6 },
  pageHeader: {
    backgroundColor: GREEN,
    paddingHorizontal: 22,
    paddingTop: 20 + STATUS_BAR_HEIGHT,
    paddingBottom: 28,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 18
  },
  backButton: { alignSelf: "flex-start", paddingVertical: 8, paddingRight: 18 },
  backText: { color: "#D7F0E2", fontSize: 16, fontWeight: "700" },
  pageTitle: { color: WHITE, fontSize: 26, fontWeight: "900", marginTop: 10 },
  pageSubtitle: { color: "#D7F0E2", fontSize: 14, marginTop: 6 },

  title: { fontSize: 24, fontWeight: "800", color: GREEN, marginBottom: 12 },
  blockTitle: { fontSize: 19, color: "#17251D", fontWeight: "800", marginTop: 18, marginBottom: 10 },
  input: {
    backgroundColor: WHITE, borderWidth: 1, borderColor: "#DFE8E2",
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    color: "#17251D", minHeight: 46
  },
  multiline: { minHeight: 90 },
  inputLabel: { color: "#526158", fontWeight: "700", marginBottom: 6, marginTop: 4, fontSize: 13 },
  infoValue: { color: "#17251D", fontSize: 15, marginBottom: 10 },
  btn: { paddingVertical: 15, paddingHorizontal: 14, borderRadius: 12, alignItems: "center", marginVertical: 6 },
  btnRow: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  btnIcon: { fontSize: 16, marginRight: 8, color: WHITE },
  btnText: { color: WHITE, fontWeight: "800", fontSize: 15, flexShrink: 1, textAlign: "center" },
  badge: {
    minWidth: 22, height: 22, borderRadius: 11, backgroundColor: "#FFFFFF",
    alignItems: "center", justifyContent: "center", marginLeft: 10, paddingHorizontal: 6
  },
  badgeText: { color: GREEN, fontWeight: "900", fontSize: 12 },
  link: { color: GREEN, textAlign: "center", marginVertical: 18, fontWeight: "700" },
  link2: { color: GREEN, fontWeight: "700", marginTop: 8 },
  legalLinks: { flexDirection: "row", justifyContent: "space-around", marginTop: 6 },
  roleCard: {
    padding: 18, backgroundColor: WHITE, borderWidth: 1,
    borderColor: "#E7EEE9", borderRadius: 16, marginBottom: 12
  },

  termsRow: { flexDirection: "row", alignItems: "flex-start", marginVertical: 8 },
  checkbox: {
    width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: "#B9C8BF",
    alignItems: "center", justifyContent: "center", marginRight: 10, marginTop: 1, backgroundColor: WHITE
  },
  checkboxOn: { backgroundColor: GREEN, borderColor: GREEN },
  checkboxMark: { color: WHITE, fontWeight: "900", fontSize: 14 },
  termsText: { flex: 1, color: "#3E4F45", fontSize: 13, lineHeight: 19 },
  termsLink: { color: GREEN, fontWeight: "700" },

  legalRow: { flexDirection: "row", marginTop: 10 },
  legalBullet: { color: GREEN, fontWeight: "900", marginRight: 8, fontSize: 16 },
  legalText: { flex: 1, color: "#3E4F45", fontSize: 14, lineHeight: 20 },

  notice: {
    backgroundColor: "#E0F3E8", borderRadius: 14, padding: 14,
    marginBottom: 12, borderWidth: 1, borderColor: "#C4E5D2"
  },
  noticeDemo: { backgroundColor: "#FFF6DD", borderColor: "#F1DFA6" },
  noticeTitle: { color: "#17251D", fontWeight: "800", fontSize: 15 },
  noticeText: { color: "#3E4F45", fontSize: 13, marginTop: 4, lineHeight: 19 },

  marketHeader: {
    backgroundColor: GREEN,
    paddingHorizontal: 18,
    paddingTop: 16 + STATUS_BAR_HEIGHT,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24
  },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  marketLogo: { fontSize: 22, fontWeight: "900", color: WHITE },
  marketWelcome: { fontSize: 20, fontWeight: "800", color: WHITE, marginTop: 6 },
  marketSubtitle: { color: "#D7F0E2", marginTop: 6, fontWeight: "600" },
  cartBubble: { backgroundColor: WHITE, borderRadius: 22, paddingVertical: 10, paddingHorizontal: 14 },
  bubbles: { flexDirection: "row", gap: 8 },

  chip: {
    backgroundColor: "#EAF4EE", paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 20, marginRight: 8, borderWidth: 1, borderColor: "#EAF4EE"
  },
  chipActive: { backgroundColor: "#D0EBDD", borderColor: GREEN },
  chipText: { color: DARK, fontSize: 12, fontWeight: "600" },

  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  product: {
    width: "48%", backgroundColor: WHITE, borderRadius: 14, padding: 9,
    marginBottom: 12, borderWidth: 1, borderColor: "#E7EEE9"
  },
  productPhoto: {
    height: 120, backgroundColor: "#EAF4EE", borderRadius: 10,
    alignItems: "center", justifyContent: "center", overflow: "hidden"
  },
  productImage: { width: "100%", height: "100%", resizeMode: "cover" },
  heart: {
    position: "absolute", right: 8, top: 8, backgroundColor: WHITE,
    width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center"
  },
  soldOut: {
    position: "absolute", left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(17,28,22,0.75)", paddingVertical: 4, alignItems: "center"
  },
  soldOutText: { color: WHITE, fontSize: 11, fontWeight: "800" },
  productName: { fontWeight: "800", fontSize: 14, color: "#183C29", marginTop: 8 },
  shopName: { fontSize: 10, color: "#6F7D74", marginTop: 3 },
  price: { fontWeight: "800", fontSize: 15, color: GREEN, marginVertical: 4 },
  addButton: { backgroundColor: GREEN, padding: 9, borderRadius: 10, alignItems: "center", marginTop: 7 },
  addButtonOff: { backgroundColor: "#9AA79F" },
  addText: { color: WHITE, fontWeight: "800", fontSize: 12 },

  bottomNav: {
    position: "absolute",
    left: 18, right: 18,
    bottom: Platform.OS === "android" ? 32 : 16,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 40, borderWidth: 1, borderColor: "#E7EEE9",
    paddingVertical: 8, paddingHorizontal: 10,
    elevation: 8,
    shadowColor: "#102818", shadowOpacity: 0.16, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }
  },
  navItem: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: "#F1F4F2", borderWidth: 1, borderColor: "#E3EAE6",
    alignItems: "center", justifyContent: "center"
  },
  navItemActive: { backgroundColor: "#111C16", borderColor: "#111C16" },
  navIcon: { fontSize: 20, color: "#17251D" },
  navIconActive: { color: WHITE },

  detailCard: {
    backgroundColor: WHITE, borderRadius: 16, padding: 18,
    marginTop: 18, borderWidth: 1, borderColor: "#E7EEE9"
  },
  detailBack: { alignSelf: "flex-start", paddingVertical: 4, paddingRight: 16, marginBottom: 8 },
  detailBackText: { color: GREEN, fontWeight: "700", fontSize: 15 },
  detailEmoji: { fontSize: 90, textAlign: "center", marginVertical: 16 },
  detailImage: { width: "100%", height: 240, borderRadius: 12, resizeMode: "cover" },
  detailThumb: { width: 64, height: 64, borderRadius: 8, marginRight: 8, borderWidth: 2, borderColor: "transparent" },
  detailThumbActive: { borderColor: GREEN },
  detailText: { color: "#526158", fontSize: 15, marginBottom: 6 },
  deliveryBox: {
    backgroundColor: "#F4F9F6", borderRadius: 12, padding: 12,
    marginTop: 10, borderWidth: 1, borderColor: "#E0EDE5"
  },
  deliveryBoxTitle: { color: "#17251D", fontWeight: "800", marginBottom: 4 },

  orderCard: {
    backgroundColor: WHITE, padding: 15, borderRadius: 14,
    marginBottom: 10, borderWidth: 1, borderColor: "#E7EEE9"
  },
  orderLine: { color: "#3E4F45", fontSize: 14, marginTop: 3 },
  statusLine: { color: GREEN, fontWeight: "800", marginTop: 4 },
  faqTitle: { color: "#17251D", fontWeight: "800", marginTop: 10 },
  qtyRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  qtyButton: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: "#E0F3E8",
    alignItems: "center", justifyContent: "center"
  },
  qtyText: { color: GREEN, fontSize: 20, fontWeight: "800" },
  qtyValue: { marginHorizontal: 14, fontSize: 16, fontWeight: "800", color: "#17251D" },
  remove: { color: "#B3261E", fontWeight: "800", padding: 8 },
  total: { fontSize: 20, fontWeight: "800", color: DARK, marginVertical: 12 },
  recapRow: {
    flexDirection: "row", justifyContent: "space-between",
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#E7EEE9"
  },
  recapName: { color: "#17251D", flex: 1, paddingRight: 10 },
  recapPrice: { color: GREEN, fontWeight: "800" },
  emptyCard: {
    backgroundColor: WHITE, padding: 18, borderRadius: 16, marginVertical: 10,
    alignItems: "center", borderWidth: 1, borderColor: "#E7EEE9"
  },
  gear: {
    position: "absolute", top: 10, right: 10, width: 40, height: 40,
    borderRadius: 20, backgroundColor: "#F1F4F2", alignItems: "center", justifyContent: "center"
  },
  gearText: { fontSize: 20, color: "#17251D" },
  verifyBadge: { marginTop: 10, color: "#8A6D00", fontWeight: "800", fontSize: 12 },
  verifyBadgeOk: { color: GREEN },
  sellerBadge: { color: GREEN, fontSize: 11, fontWeight: "800", marginTop: 3 },

  manageTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  manageThumb: {
    width: 64, height: 64, borderRadius: 10, backgroundColor: "#EAF4EE",
    alignItems: "center", justifyContent: "center", overflow: "hidden"
  },
  manageThumbImage: { width: "100%", height: "100%" },
  stockBadge: { color: GREEN, fontSize: 12, fontWeight: "700" },
  stockBadgeOff: { color: "#B3261E" },
  manageActions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  smallBtn: {
    borderWidth: 1, borderColor: GREEN, borderRadius: 10,
    paddingVertical: 8, paddingHorizontal: 12
  },
  smallBtnText: { color: GREEN, fontWeight: "700", fontSize: 12 },
  smallBtnFilled: { backgroundColor: GREEN, borderRadius: 10, paddingVertical: 9, paddingHorizontal: 14 },
  smallBtnFilledText: { color: WHITE, fontWeight: "800", fontSize: 12 },
  smallBtnDanger: { borderColor: "#B3261E" },
  smallBtnDangerText: { color: "#B3261E", fontWeight: "700", fontSize: 12 },
  refused: { color: "#B3261E", fontWeight: "700", marginTop: 6 },
  waiting: { color: "#8A6D00", fontWeight: "700", marginTop: 8 },
  deliveryTitle: { color: "#17251D", fontWeight: "800", marginTop: 12, marginBottom: 6 },
  proposalBox: {
    backgroundColor: "#FFF6DD", borderRadius: 12, padding: 12,
    marginTop: 10, borderWidth: 1, borderColor: "#F1DFA6"
  },
  proposalTitle: { color: "#17251D", fontWeight: "800" },
  notifUnread: { borderColor: GREEN, backgroundColor: "#F2FAF5" },
  notifRow: { flexDirection: "row", alignItems: "center" },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: GREEN, marginLeft: 8 },

  stepRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  stepDot: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: "#C9D6CE",
    alignItems: "center", justifyContent: "center", marginRight: 10
  },
  stepDotDone: { backgroundColor: GREEN, borderColor: GREEN },
  stepDotText: { color: WHITE, fontSize: 12, fontWeight: "900" },
  stepText: { color: "#17251D", fontSize: 14 },
  stepTextCurrent: { fontWeight: "800", color: GREEN },
  stepTextPending: { color: "#8A988F" },

  metricsGrid: {
    flexDirection: "row", flexWrap: "wrap",
    justifyContent: "space-between", marginTop: 14
  },
  metric: {
    width: "100%", backgroundColor: WHITE, borderRadius: 14,
    padding: 14, marginBottom: 10, borderWidth: 1, borderColor: "#E7EEE9"
  },
  metricHalf: { width: "48%" },
  metricValue: { color: GREEN, fontSize: 19, fontWeight: "900" },
  metricLabel: { color: "#66746B", fontSize: 12, marginTop: 5 },

  chart: { flexDirection: "row", justifyContent: "space-between", marginTop: 12 },
  barCol: { flex: 1, alignItems: "center" },
  barValue: { color: "#17251D", fontSize: 12, fontWeight: "800", marginBottom: 4 },
  barTrack: {
    width: 22, height: 110, justifyContent: "flex-end",
    backgroundColor: "#EEF4F0", borderRadius: 8, overflow: "hidden"
  },
  barFill: { width: "100%", backgroundColor: GREEN, borderRadius: 8 },
  barEmpty: { backgroundColor: "#CFE0D6" },
  barLabel: { color: "#6F7D74", fontSize: 11, marginTop: 6 },

  photoRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginVertical: 10 },
  photoThumbWrap: { position: "relative" },
  photoThumb: { width: 88, height: 88, borderRadius: 10 },
  removePhoto: {
    position: "absolute", top: -7, right: -7, width: 24, height: 24,
    borderRadius: 12, backgroundColor: "#B3261E",
    alignItems: "center", justifyContent: "center"
  },
  removePhotoText: { color: WHITE, fontWeight: "bold", fontSize: 18, lineHeight: 21 },
  addPhoto: {
    width: 88, height: 88, borderRadius: 10, borderWidth: 1,
    borderStyle: "dashed", borderColor: GREEN,
    alignItems: "center", justifyContent: "center", backgroundColor: "#EAF4EE"
  },
  addPhotoIcon: { color: GREEN, fontSize: 28 },
  addPhotoText: { color: GREEN, fontSize: 11 }
});
