"""Giả mã thiết kế G9.5. Người học điều khiển từng lượt và mỗi cổng duyệt."""

STAGES = (
    "endpoint_model",
    "domain_and_boundaries",
    "state_model",
    "security_mapping",
    "response_schema",
    "combine_cases",
)


def design_and_run(api, approved_inputs):
    approved = {}
    for stage in STAGES:
        prompt = wait_for_student_prompt(api, stage)
        raw_output = call_llm(stage, approved_inputs, approved, prompt)
        raw_ref = save_raw_verbatim(api, stage, prompt.id, raw_output)
        present_for_review(raw_ref)
        approval = wait_for_student_approval(raw_ref)
        if approval is None:
            return
        approved[stage] = approval.accepted_output

    candidates = store_cases_json(api, approved["combine_cases"])
    validate_only(candidates)
    reviewed_cases = wait_for_case_audit_and_student_extensions(candidates)
    if reviewed_cases is None or not reviewed_cases.approved:
        return

    validate_for_export(reviewed_cases)
    collection, csv_data = generate_artifacts_per_api(reviewed_cases)
    export_excel(reviewed_cases, results=None)
    if not wait_for_run_request(api):
        return

    results = run_newman_per_api(collection, csv_data, api)
    export_excel(reviewed_cases, results=results)
