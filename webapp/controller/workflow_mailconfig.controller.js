sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageBox",
    "payoutdev/model/formatter",
],
    function (Controller, JSONModel, BusyIndicator, MessageBox, formatter) {
        "use strict";
 
        return Controller.extend("payoutdev.controller.workflow_mailconfig", {
            formatter: formatter,
 
            onInit: function () {
                // var oModelApi = this.getOwnerComponent().getModel("globalModel");
                // this.oApi = oModelApi.getData().API;
 
                this.oGlobalWFModel = this.getOwnerComponent().getModel("oGlobalWFModel");
 
                this.globalModel = this.getOwnerComponent().getModel("globalModel");
 
                // Set the URL from the global model
                this.URL = this.globalModel.URL;
 
                var oModel = this.getOwnerComponent().getModel("selectedData");
                this.getView().setModel(oModel, "selectedData");
 
                var router = sap.ui.core.UIComponent.getRouterFor(this).getRoute("Routeworkflow_mailconfig");
                router.attachMatched(this.onObjectMatched, this);
                this._createQUILJSContainer();
            },
 
            onObjectMatched() {
                this.wfid = this.getOwnerComponent().getModel("oGlobalWFModel").getProperty("/selectedWorkflowId");
                this.getWFNo();
                this.wf_type = this.oGlobalWFModel.getProperty("/wf_type")
 
                // if (this.wf_type === "Payout Process Review Notification" || this.wf_type === "Payout Approval Notification") {
                //     this.getView().byId("idPayoutQUillJS").setVisible(false)
               
                // } else {
                //     this.getView().byId("idPayoutQUillJS").setVisible(true)
                // }
                if (this.wf_type === "Operated Payout Creation Notification") {
                    this.getView().byId("idPayoutQUillJS").setVisible(true)
                    this.getView().byId("idPayoutQUillJScreatedby").setVisible(true)
                    this.getView().byId("idPayoutQUillJSventure").setVisible(true)
                    this.getView().byId("idPayoutQUillJSBeginDate").setVisible(true)
                    this.getView().byId("idPayoutQUillJSWBSDetails").setVisible(true);
                    this.getView().byId("idPayoutQUillJSLink").setVisible(true)

                    this.getView().byId("idPayoutQUillJSMonthlyprocessavedby").setVisible(false)
                    this.getView().byId("idPayoutQUillJSGroupuid").setVisible(false)
                    this.getView().byId("idPayoutQUillJSProcessId").setVisible(false)
                    this.getView().byId("idPayoutQUillJSRecalculationChangedDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSApprovedBy").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatusRjectReason").setVisible(false)
                    this.getView().byId("idPayoutQUillJScomment").setVisible(false)
                    this.getView().byId("idPayoutQUillJSPayoutIdRejectBy").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatus").setVisible(false)
               
                }
                if (this.wf_type === "Payout Process Review Notification") {
                    this.getView().byId("idPayoutQUillJSMonthlyprocessavedby").setVisible(true)
                    this.getView().byId("idPayoutQUillJSLink").setVisible(true)
                    this.getView().byId("idPayoutQUillJSGroupuid").setVisible(true)
 
                    this.getView().byId("idPayoutQUillJS").setVisible(false)
                    this.getView().byId("idPayoutQUillJScreatedby").setVisible(false)
                    this.getView().byId("idPayoutQUillJSventure").setVisible(false)
                    this.getView().byId("idPayoutQUillJSBeginDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSRecalculationChangedDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSApprovedBy").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatusRjectReason").setVisible(false)
                    this.getView().byId("idPayoutQUillJScomment").setVisible(false)
                    this.getView().byId("idPayoutQUillJSPayoutIdRejectBy").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatus").setVisible(false)
                    this.getView().byId("idPayoutQUillJSWBSDetails").setVisible(false)
                }
                if (this.wf_type === "Payout Approval Notification") {
                    this.getView().byId("idPayoutQUillJSProcessId").setVisible(true)
                    this.getView().byId("idPayoutQUillJSLink").setVisible(true)
                    this.getView().byId("idPayoutQUillJSApprovedBy").setVisible(true)
                    this.getView().byId("idPayoutQUillJS").setVisible(true)
                    
                    this.getView().byId("idPayoutQUillJScreatedby").setVisible(false)
                    this.getView().byId("idPayoutQUillJSventure").setVisible(false)
                    this.getView().byId("idPayoutQUillJSBeginDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSMonthlyprocessavedby").setVisible(false)
                    this.getView().byId("idPayoutQUillJSGroupuid").setVisible(false)
                    this.getView().byId("idPayoutQUillJSRecalculationChangedDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatusRjectReason").setVisible(false)
                    this.getView().byId("idPayoutQUillJScomment").setVisible(false)
                    this.getView().byId("idPayoutQUillJSPayoutIdRejectBy").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatus").setVisible(false);
                    this.getView().byId("idPayoutQUillJSWBSDetails").setVisible(false)
                }
                if (this.wf_type ==="Payout Recalculation Notification") {
                    this.getView().byId("idPayoutQUillJSLink").setVisible(true)
                    this.getView().byId("idPayoutQUillJS").setVisible(true)
                    this.getView().byId("idPayoutQUillJSRecalculationChangedDate").setVisible(true)
                    this.getView().byId("idPayoutQUillJScreatedby").setVisible(true)

                    this.getView().byId("idPayoutQUillJSventure").setVisible(false)
                    this.getView().byId("idPayoutQUillJSBeginDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSMonthlyprocessavedby").setVisible(false)
                    this.getView().byId("idPayoutQUillJSGroupuid").setVisible(false)
                    this.getView().byId("idPayoutQUillJSProcessId").setVisible(false)
                    this.getView().byId("idPayoutQUillJSApprovedBy").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatusRjectReason").setVisible(false)
                    this.getView().byId("idPayoutQUillJScomment").setVisible(false)
                    this.getView().byId("idPayoutQUillJSPayoutIdRejectBy").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatus").setVisible(false);
                    this.getView().byId("idPayoutQUillJSWBSDetails").setVisible(false)
                }
                if (this.wf_type ==="Status Reverted to Active") {
                    this.getView().byId("idPayoutQUillJS").setVisible(true)
                    this.getView().byId("idPayoutQUillJSStatusRjectReason").setVisible(true)
                    this.getView().byId("idPayoutQUillJSPayoutIdRejectBy").setVisible(true)
                    this.getView().byId("idPayoutQUillJSLink").setVisible(true)

                    this.getView().byId("idPayoutQUillJScreatedby").setVisible(false)
                    this.getView().byId("idPayoutQUillJSventure").setVisible(false)
                    this.getView().byId("idPayoutQUillJSBeginDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSMonthlyprocessavedby").setVisible(false)
                    this.getView().byId("idPayoutQUillJSGroupuid").setVisible(false)
                    this.getView().byId("idPayoutQUillJSProcessId").setVisible(false)
                    this.getView().byId("idPayoutQUillJSRecalculationChangedDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJScomment").setVisible(false)
                    this.getView().byId("idPayoutQUillJSApprovedBy").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatus").setVisible(false);
                    this.getView().byId("idPayoutQUillJSWBSDetails").setVisible(false)
                }
                if (this.wf_type ==="Non-Op Payout Upload Notification") {
                    this.getView().byId("idPayoutQUillJS").setVisible(true)
                    this.getView().byId("idPayoutQUillJScreatedby").setVisible(true)
                    this.getView().byId("idPayoutQUillJSLink").setVisible(true)

                    this.getView().byId("idPayoutQUillJSventure").setVisible(false)
                    this.getView().byId("idPayoutQUillJSBeginDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSMonthlyprocessavedby").setVisible(false)
                    this.getView().byId("idPayoutQUillJSGroupuid").setVisible(false)
                    this.getView().byId("idPayoutQUillJSProcessId").setVisible(false)
                    this.getView().byId("idPayoutQUillJSRecalculationChangedDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSApprovedBy").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatusRjectReason").setVisible(false)
                    this.getView().byId("idPayoutQUillJScomment").setVisible(false)
                    this.getView().byId("idPayoutQUillJSPayoutIdRejectBy").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatus").setVisible(false);
                    this.getView().byId("idPayoutQUillJSWBSDetails").setVisible(false)
                }
                if (this.wf_type ==="Non-Op Payout Creation Notification") {
                    this.getView().byId("idPayoutQUillJScreatedby").setVisible(true)
                    this.getView().byId("idPayoutQUillJS").setVisible(true)
                    this.getView().byId("idPayoutQUillJSLink").setVisible(true)

                    this.getView().byId("idPayoutQUillJSventure").setVisible(false)
                    this.getView().byId("idPayoutQUillJSBeginDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSMonthlyprocessavedby").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatus").setVisible(false)
                    this.getView().byId("idPayoutQUillJSGroupuid").setVisible(false)
                    this.getView().byId("idPayoutQUillJSProcessId").setVisible(false)
                    this.getView().byId("idPayoutQUillJSRecalculationChangedDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSApprovedBy").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatusRjectReason").setVisible(false)
                    this.getView().byId("idPayoutQUillJScomment").setVisible(false)
                    this.getView().byId("idPayoutQUillJSPayoutIdRejectBy").setVisible(false)
                    this.getView().byId("idPayoutQUillJSWBSDetails").setVisible(false)
                }
                if (this.wf_type ==="Status Change to Paid Out") {
                    this.getView().byId("idPayoutQUillJSApprovedBy").setVisible(true)
                    this.getView().byId("idPayoutQUillJS").setVisible(true)
                    this.getView().byId("idPayoutQUillJSLink").setVisible(true)
                    this.getView().byId("idPayoutQUillJSStatus").setVisible(true)
                    this.getView().byId("idPayoutQUillJScreatedby").setVisible(false)
                    this.getView().byId("idPayoutQUillJSventure").setVisible(false)
                    this.getView().byId("idPayoutQUillJSBeginDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSMonthlyprocessavedby").setVisible(false)
                    this.getView().byId("idPayoutQUillJSGroupuid").setVisible(false)
                    this.getView().byId("idPayoutQUillJSProcessId").setVisible(false)
                    this.getView().byId("idPayoutQUillJSRecalculationChangedDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatusRjectReason").setVisible(false)
                    this.getView().byId("idPayoutQUillJSPayoutIdRejectBy").setVisible(false)
                    this.getView().byId("idPayoutQUillJScomment").setVisible(false)
                    this.getView().byId("idPayoutQUillJSWBSDetails").setVisible(false)
                }
                if (this.wf_type ==="Payout Rejection Notification") {
                    this.getView().byId("idPayoutQUillJS").setVisible(false);
                    this.getView().byId("idPayoutQUillJSPayoutIdRejectBy").setVisible(true)
                    this.getView().byId("idPayoutQUillJScomment").setVisible(true);
                    
                    this.getView().byId("idPayoutQUillJScreatedby").setVisible(false)
                    this.getView().byId("idPayoutQUillJSventure").setVisible(false)
                    this.getView().byId("idPayoutQUillJSBeginDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSMonthlyprocessavedby").setVisible(false)
                    this.getView().byId("idPayoutQUillJSLink").setVisible(true)
                    this.getView().byId("idPayoutQUillJSGroupuid").setVisible(false)
                    this.getView().byId("idPayoutQUillJSProcessId").setVisible(false)
                    this.getView().byId("idPayoutQUillJSRecalculationChangedDate").setVisible(false)
                    this.getView().byId("idPayoutQUillJSApprovedBy").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatusRjectReason").setVisible(false)
                    this.getView().byId("idPayoutQUillJSStatus").setVisible(false);
                    this.getView().byId("idPayoutQUillJSWBSDetails").setVisible(false)
                }
            },
            onAfterRendering() {
                // this.onNameChange();
            },
 
            onClickQuillJS: function () {
                if (this.oQuill) {
                    const range = this.oQuill.getSelection();
                    if (range) {
                        this.oQuill.insertText(range.index, ' [PAYOUT_IDS] ');
                    } else {
                        sap.m.MessageToast.show("Please place the cursor in the editor.");
                    }
                    } else {
                    sap.m.MessageToast.show("Quill editor is not initialized.");
                }
            },
            onClickQuillJSCreatedby:function(){
                if (this.oQuill) {
                    const range = this.oQuill.getSelection();
                    if (range) {
                        this.oQuill.insertText(range.index, ' [CREATED_BY] ');
                    } else {
                        sap.m.MessageToast.show("Please place the cursor in the editor.");
                    }
                } else {
                    sap.m.MessageToast.show("Quill editor is not initialized.");
                }
            },
            onClickQuillJSventure:function(){
                if (this.oQuill) {
                    const range = this.oQuill.getSelection();
                    if (range) {
                        this.oQuill.insertText(range.index, ' [VENTURE] ');
                    } else {
                        sap.m.MessageToast.show("Please place the cursor in the editor.");
                    }
                } else {
                    sap.m.MessageToast.show("Quill editor is not initialized.");
                }
            },
            onClickQuillJSBeginDate:function(){
                if (this.oQuill) {
                    const range = this.oQuill.getSelection();
                    if (range) {
                        this.oQuill.insertText(range.index, ' [BEGIN_DATE] ');
                    } else {
                        sap.m.MessageToast.show("Please place the cursor in the editor.");
                    }
                } else {
                    sap.m.MessageToast.show("Quill editor is not initialized.");
                }
            },
            onClickQuillJSStatus:function(){
                if (this.oQuill) {
                    const range = this.oQuill.getSelection();
                    if (range) {
                        this.oQuill.insertText(range.index, ' [STATUS] ');
                    } else {
                        sap.m.MessageToast.show("Please place the cursor in the editor.");
                    }
                } else {
                    sap.m.MessageToast.show("Quill editor is not initialized.");
                }
            },
            onClickQuillJSMonthlyProcesssavedby:function(){
                if (this.oQuill) {
                    const range = this.oQuill.getSelection();
                    if (range) {
                        this.oQuill.insertText(range.index, ' [MONTHLY_PROCESS_SAVED_BY] ');
                    } else {
                        sap.m.MessageToast.show("Please place the cursor in the editor.");
                    }
                } else {
                    sap.m.MessageToast.show("Quill editor is not initialized.");
                }
                },
                onClickQuillJSlink:function(){
                    if (this.oQuill) {
                        const range = this.oQuill.getSelection();
                        if (range) {
                            this.oQuill.insertText(range.index, ' [LINK] ');
                        } else {
                            sap.m.MessageToast.show("Please place the cursor in the editor.");
                        }
                    } else {
                        sap.m.MessageToast.show("Quill editor is not initialized.");
                    }
                },
                onClickQuillJSGroupid:function(){
                    if (this.oQuill) {
                        const range = this.oQuill.getSelection();
                        if (range) {
                            this.oQuill.insertText(range.index, ' [GROUP_ID] ');
                        } else {
                            sap.m.MessageToast.show("Please place the cursor in the editor.");
                        }
                    } else {
                        sap.m.MessageToast.show("Quill editor is not initialized.");
                    }
                },
                onClickQuillJSProcessId:function(){
                    if (this.oQuill) {
                        const range = this.oQuill.getSelection();
                        if (range) {
                            this.oQuill.insertText(range.index, ' [PROCESS_ID] ');
                        } else {
                            sap.m.MessageToast.show("Please place the cursor in the editor.");
                        }
                    } else {
                        sap.m.MessageToast.show("Quill editor is not initialized.");
                    }
                },
                
                onClickQuillJSRecalculationchangeddate:function(){
                    if (this.oQuill) {
                        const range = this.oQuill.getSelection();
                        if (range) {
                            this.oQuill.insertText(range.index, ' [CHANGED_DATE] ');
                        } else {
                            sap.m.MessageToast.show("Please place the cursor in the editor.");
                        }
                    } else {
                        sap.m.MessageToast.show("Quill editor is not initialized.");
                    }
                },
                onClickQuillJSApprovedBy:function(){
                    if (this.oQuill) {
                        const range = this.oQuill.getSelection();
                        if (range) {
                            this.oQuill.insertText(range.index, ' [APPROVED_BY] ');
                        } else {
                            sap.m.MessageToast.show("Please place the cursor in the editor.");
                        }
                    } else {
                        sap.m.MessageToast.show("Quill editor is not initialized.");
                    }
                },
                onClickQuillJSStatusRejectReason:function(){
                    if (this.oQuill) {
                        const range = this.oQuill.getSelection();
                        if (range) {
                            this.oQuill.insertText(range.index, ' [STATUS_REJECT_REASON] ');
                        } else {
                            sap.m.MessageToast.show("Please place the cursor in the editor.");
                        }
                    } else {
                        sap.m.MessageToast.show("Quill editor is not initialized.");
                    }
                },
                
                onClickQuillJSCOMMENTS:function(){
                    if (this.oQuill) {
                        const range = this.oQuill.getSelection();
                        if (range) {
                            this.oQuill.insertText(range.index, ' [COMMENTS] ');
                        } else {
                            sap.m.MessageToast.show("Please place the cursor in the editor.");
                        }
                    } else {
                        sap.m.MessageToast.show("Quill editor is not initialized.");
                    }
                },
                onClickQuillJSPayoutIdRejectBy:function(){
                    if (this.oQuill) {
                        const range = this.oQuill.getSelection();
                        if (range) {
                            this.oQuill.insertText(range.index, ' [REJECTED_BY] ');
                        } else {
                            sap.m.MessageToast.show("Please place the cursor in the editor.");
                        }
                    } else {
                        sap.m.MessageToast.show("Quill editor is not initialized.");
                    }
                },
                onClickQuillJSWBSDetails:function(){
                    if (this.oQuill) {
                        const range = this.oQuill.getSelection();
                        if (range) {
                            this.oQuill.insertText(range.index, ' [WBS_DETAILS] ');
                        } else {
                            sap.m.MessageToast.show("Please place the cursor in the editor.");
                        }
                    } else {
                        sap.m.MessageToast.show("Quill editor is not initialized.");
                    }
                },
            _createQUILJSContainer: function () {
                var oVBox = this.byId("QuilJSimplement");
                if (!document.getElementById('editor')) {
                    var oHtml = new sap.ui.core.HTML({
                        content: '<div id="editor"></div>',
                        afterRendering: function () {
                            this._initializeQuillJS();
                        }.bind(this)
                    });
                    oVBox.addItem(oHtml);
                }
            },
            _initializeQuillJS: function () {
                const container = document.getElementById('editor');
                if (container && !container.__quill) {
                    this.oQuill = new Quill(container, {
                        theme: 'snow'
                    });
                    container.__quill = this.oQuill;
                }
            },
 
            getWFNo: function () {
                if (this.wfid != undefined) {
                    this.getWFMail();
                    this.getWFStage();
                } else {
                    this.getView().byId("tomail").setValue("")
                    this.getView().byId("subject").setValue("")
                    this.onNameChange();
                }
            },
 
            getWFMail() {
                var that = this;
                BusyIndicator.show();
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: this.URL + "/get_wf_mail?wf_id=" + this.wfid,
                    async: false,
                    success: function (data) {
                        BusyIndicator.hide();
                        that.getOwnerComponent().getModel("oGlobalWFModel").setProperty('/wf_Mail', data);
 
                        // Check if Quill instance is initialized
                        if (that.oQuill) {
                            // Set the content of the Quill editor
                            that.oQuill.root.innerHTML = data.mailbody;
                        } else {
                            // Fallback in case Quill instance is not initialized yet
                            console.warn("Quill editor is not initialized.");
                        }
                    },
                    error: function (error) {
                        BusyIndicator.hide();
                        MessageBox.error("Failed to fetch workflow data. " + error.responseText);
                    }
                });
            },
 
            getWFStage() {
                var that = this;
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: this.URL + "/get_wf_staged?wf_id=" + this.wfid,
                    success: function (data) {
                        let emails = data.approvers.map(item => item.mail).join(',');
                        that.getOwnerComponent().getModel("oGlobalWFModel").setProperty('/wf_stagetoMail', emails);
                        that.onNameChange();
                    },
                    error: function (error) {
                        BusyIndicator.hide();
                        MessageBox.error("Failed to fetch workflow data. " + error.responseText);
                    }
                });
            },
 
            handleClose: function () {
                this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
                this.getOwnerComponent().getRouter().navTo("Routeworkflow_node");
            },
 
            onPressOpenMailBody: function () {
 
            },
 
            handleSave: function () {
                // Validate fields before proceeding
                if (!this.validateMailFields()) {
                    return; // Stop execution if validation fails
                }
 
                var oView = this.getView();
                var toMail = oView.byId("tomail").getValue();
                var subject = oView.byId("subject").getValue();
                var ccMail = oView.byId("ccMail").getValue();
                var bccMail = oView.byId("bccMail").getValue();
                var mailBody = this.oQuill.root.innerHTML
 
                var oData = {
                    "wf_id": this.wfid,
                    "subject": subject,
                    "cc": ccMail,
                    "bcc": bccMail,
                    "mailbody": mailBody,
                    "created_by": this.globalModel.userinfoo,
                    "created_at": new Date().toISOString()
                };
 
                this.wfAppMail(oData); // Call function to save the data
            },
            wfAppMail: function (oData) {
                var that = this;
                BusyIndicator.show();
 
                jQuery.ajax({
                    type: "POST",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    data: JSON.stringify(oData),
                    contentType: "application/json",
                    url: this.URL + "/wf_approver_mail",
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        BusyIndicator.hide();
                        MessageBox.success(data.message);
                        that.getView().byId("tomail").setValue("")
                        that.getView().byId("subject").setValue("")
                        that.handleClose();
                    },
                    error: function (error) {
                        MessageBox.error(error.responseText);
                        BusyIndicator.hide();
                    }
                });
            },
 
            handleUpdate: function () {
                // Validate fields before proceeding
                if (!this.validateMailFields()) {
                    return; // Stop execution if validation fails
                }
 
                var oView = this.getView();
                var toMail = oView.byId("tomail").getValue();
                var subject = oView.byId("subject").getValue();
                var ccMail = oView.byId("ccMail").getValue();
                var bccMail = oView.byId("bccMail").getValue();
                var mailBody = this.oQuill.root.innerHTML
 
                var oData = {
                    "wf_id": this.wfid,
                    "subject": subject,
                    "cc": ccMail,
                    "bcc": bccMail,
                    "mailbody": mailBody,
                    "updated_by": this.globalModel.userinfoo,
                    "created_at": new Date().toISOString()
                };
 
                this.wfUpdateAppMail(oData); // Call function to update the data
            },
 
            wfUpdateAppMail: function (oData) {
                var that = this;
                BusyIndicator.show();
 
                jQuery.ajax({
                    type: "POST",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    data: JSON.stringify(oData),
                    contentType: "application/json",
                    url: this.URL + "/wf_update_approver_mail",
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        BusyIndicator.hide();
                        MessageBox.success(data.message);
                        that.handleClose()
                    },
                    error: function (error) {
                        MessageBox.error(error.responseText);
                        BusyIndicator.hide();
                    }
                });
            },
            onNameChange: function () {
 
                var sValue = this.getView().byId("tomail").getValue();
                var sValueSub = this.getView().byId("subject").getValue();
 
                var oSaveButton = this.byId("saveMail");
                var oUpdateButton = this.byId("updateMail");
 
                if (sValue === "") {
                    oSaveButton.setVisible(false);
                    oUpdateButton.setVisible(false);
                    return;
                } else {
                    oSaveButton.setVisible(true);
                    oUpdateButton.setVisible(false);
                }
                if (sValueSub === "") {
                    oSaveButton.setVisible(true);
                    oUpdateButton.setVisible(false);
                    return;
                } else {
                    oSaveButton.setVisible(false);
                    oUpdateButton.setVisible(true);
                }
            },
            validateMailFields: function () {
                var oView = this.getView();
                var bValid = true;
 
                // Get the input fields
                var toMail = oView.byId("tomail");
                var ccMail = oView.byId("ccMail");
                var subject = oView.byId("subject");
 
                // Clear previous value states
                toMail.setValueState(sap.ui.core.ValueState.None);
                ccMail.setValueState(sap.ui.core.ValueState.None);
                subject.setValueState(sap.ui.core.ValueState.None);
 
                // Validate "To" field
                if (!toMail.getValue()) {
                    toMail.setValueState(sap.ui.core.ValueState.Error);
                    toMail.setValueStateText("This field is mandatory");
                    bValid = false;
                }
 
                // Validate "CC" field
                if (!ccMail.getValue()) {
                    ccMail.setValueState(sap.ui.core.ValueState.Error);
                    ccMail.setValueStateText("This field is mandatory");
                    bValid = false;
                }
 
                // Validate "Subject" field
                if (!subject.getValue()) {
                    subject.setValueState(sap.ui.core.ValueState.Error);
                    subject.setValueStateText("This field is mandatory");
                    bValid = false;
                }
 
                return bValid;
            },
 
        });
    });