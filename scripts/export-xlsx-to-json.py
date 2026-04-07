"""
Lê a planilha oficial e gera prisma/seed-data.json para o seed do Prisma.
Execute: python scripts/export-xlsx-to-json.py [caminho.xlsx]
"""
from __future__ import annotations

import json
import sys
from datetime import date, datetime
from pathlib import Path

try:
    from openpyxl import load_workbook
except ImportError:
    print("Instale openpyxl: pip install openpyxl")
    sys.exit(1)


def norm_priority(v) -> str | None:
    if v is None:
        return None
    s = str(v).strip().upper()
    s = s.replace("É", "E").replace("Ã", "A")  # MÉDIA -> MEDIA rough
    if "MED" in s or s == "MÉDIA" or "MEDIA" in s:
        return "MEDIA"
    if "BAIX" in s:
        return "BAIXA"
    if "ALT" in s:
        return "ALTA"
    return None


def norm_phase_name(v) -> str | None:
    if v is None:
        return None
    s = str(v).strip()
    if not s:
        return None
    return s


def dt_iso(v):
    if v is None:
        return None
    if isinstance(v, datetime):
        return v.date().isoformat()
    if isinstance(v, date):
        return v.isoformat()
    return None


def float_or_none(v):
    if v is None:
        return None
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


def int_or_none(v):
    if v is None:
        return None
    try:
        return int(float(v))
    except (TypeError, ValueError):
        return None


def main():
    root = Path(__file__).resolve().parents[1]
    default_xlsx = Path(
        r"c:\Users\davis\OneDrive\Documentos\PLANILHA DE CONTROLE DE ATIVIDADES - 2026.xlsx"
    )
    xlsx = Path(sys.argv[1]) if len(sys.argv) > 1 else default_xlsx
    if not xlsx.is_file():
        print(f"Arquivo não encontrado: {xlsx}")
        sys.exit(1)

    wb = load_workbook(xlsx, read_only=True, data_only=True)

    contracts: list[dict] = []
    ws = wb["Controle Contratos"]
    for r in range(3, ws.max_row + 1):
        num = ws.cell(r, 2).value
        if num is None or str(num).strip() == "":
            continue
        s_num = str(num).strip()
        if s_num.upper() in ("CONTRATO", "CONTRATO "):
            continue
        pr = norm_priority(ws.cell(r, 5).value) or "MEDIA"
        phase_raw = norm_phase_name(ws.cell(r, 10).value)
        menu = norm_priority(ws.cell(r, 15).value)
        contracts.append(
            {
                "contractNumber": str(ws.cell(r, 2).value).strip(),
                "object": str(ws.cell(r, 3).value or "").strip(),
                "responsible": str(ws.cell(r, 4).value or "").strip(),
                "priority": pr,
                "startDate": dt_iso(ws.cell(r, 6).value),
                "dueDate": dt_iso(ws.cell(r, 7).value),
                "proceduralPhaseName": phase_raw,
                "phaseDetail": norm_phase_name(ws.cell(r, 13).value),
                "comments": str(ws.cell(r, 11).value or "").strip() or None,
                "menuPriority": menu,
            }
        )

    atas: list[dict] = []
    ws = wb["Controle Atas"]
    for r in range(3, ws.max_row + 1):
        arp = ws.cell(r, 1).value
        if arp is None or str(arp).strip() == "":
            continue
        s_arp = str(arp).strip()
        if s_arp.upper().startswith("ARP N"):
            continue
        pr = norm_priority(ws.cell(r, 4).value) or "MEDIA"
        phase_raw = norm_phase_name(ws.cell(r, 9).value)
        menu = norm_priority(ws.cell(r, 14).value)
        atas.append(
            {
                "arpNumber": str(ws.cell(r, 1).value).strip(),
                "object": str(ws.cell(r, 2).value or "").strip(),
                "responsible": str(ws.cell(r, 3).value or "").strip(),
                "priority": pr,
                "startDate": dt_iso(ws.cell(r, 5).value),
                "dueDate": dt_iso(ws.cell(r, 6).value),
                "proceduralPhaseName": phase_raw,
                "phaseDetail": norm_phase_name(ws.cell(r, 12).value),
                "comments": str(ws.cell(r, 10).value or "").strip() or None,
                "menuPriority": menu,
            }
        )

    nova_expiring: list[dict] = []
    nova_carp: list[dict] = []

    sheet_nl = None
    for name in wb.sheetnames:
        if "NOVA" in name.upper() and "LICIT" in name.upper():
            sheet_nl = name
            break
    if not sheet_nl:
        sheet_nl = wb.sheetnames[-1]
    ws = wb[sheet_nl]

    def row_is_data(ident, obj) -> bool:
        if ident is None:
            return False
        s = str(ident).strip()
        if not s:
            return False
        low = s.lower()
        if "atualizar lista" in low:
            return False
        if "contratos expirando" in low and "promover" in low:
            return False
        o = str(obj or "").strip().upper()
        if o == "OBJETO":
            return False
        if s.upper() in ("CONTRATO", "CONTRATO/ARP"):
            return False
        if s.upper().startswith("CONTRATO") and "/" not in s and len(s) < 20:
            return False
        return True

    mode = "expiring"
    for r in range(3, ws.max_row + 1):
        ident = ws.cell(r, 1).value
        obj = ws.cell(r, 2).value

        if ident is not None:
            low = str(ident).strip().lower()
            if "atualizar lista" in low:
                continue
            if "contratos expirando" in low and "(?)" in str(ident):
                mode = "carp"
                continue

        if not row_is_data(ident, obj):
            continue
        if obj is None or str(obj).strip() == "":
            continue

        block = "EXPIRING_CONTRACT" if mode == "expiring" else "CONTRACT_OR_ARP"
        rowd = {
            "identifier": str(ident).strip(),
            "object": str(obj).strip(),
            "dueDate": dt_iso(ws.cell(r, 3).value),
            "updatedTotalValue": float_or_none(ws.cell(r, 4).value),
            "currentSituation": str(ws.cell(r, 5).value or "").strip() or "—",
            "maxTermMonths": int_or_none(ws.cell(r, 6).value),
            "protocolDeadline": dt_iso(ws.cell(r, 7).value),
            "notes": str(ws.cell(r, 8).value or "").strip() or None,
            "blockType": block,
        }
        if block == "EXPIRING_CONTRACT":
            nova_expiring.append(rowd)
        else:
            nova_carp.append(rowd)

    wb.close()

    out = {
        "source": str(xlsx),
        "contracts": contracts,
        "atas": atas,
        "novaLicitacao": nova_expiring + nova_carp,
    }

    out_path = root / "prisma" / "seed-data.json"
    out_path.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"OK: {len(contracts)} contratos, {len(atas)} atas, {len(out['novaLicitacao'])} nova licitação -> {out_path}"
    )


if __name__ == "__main__":
    main()
