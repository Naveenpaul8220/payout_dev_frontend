/*global XLSX*/
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    'sap/ui/model/json/JSONModel',
    "sap/m/MessageToast",
    "sap/ui/core/Fragment",
    "sap/ui/core/BusyIndicator",
    'sap/m/MessageBox',
    'sap/ui/core/library',
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator',

], function (Controller, JSONModel, MessageToast, Fragment, BusyIndicator, MessageBox, coreLibrary,Filter,FilterOperator) {
    "use strict";
    var ValueState = coreLibrary.ValueState;
    return Controller.extend("payoutdev.controller.businesspartner", {

        /**
         * Initializes the controller and sets up necessary data models and properties.
         *
         * @function
         * @private
         */
        onInit: function () {
            // Reference to the current instance of the controller.
            var that = this;

            // Resource bundle for internationalization.
            that.oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();

            // Global model for storing application-wide data.
            that.globalModel = that.getOwnerComponent().getModel("globalModel");

            // JSON model based on the global model.
            var oModel = new JSONModel(that.globalModel);
            oModel.setSizeLimit(500);

            // Sets the JSON model as "oModel" in the view.
            that.getView().setModel(oModel, "oModel");

            // The URL stored in the global model.
            that.URL = that.globalModel.URL;

            that.user = that.globalModel.userinfoo
            // Call the onCompanyCodeGet function to initialize company code-related data.
            that.onCompanyCodeGet();
            that.onGetCountry()
            this.mailflag = 0;
            this.emailflag = 0;
            this.badflag = 0;
        },

        /**
         * Handles the change event for the JVBP (Joint Venture Business Partner) selection.
         *
         * @function
         * @private
         * @param {object} oEvent - The event object triggered by the change.
         */
        onChangeJVBP: function (oEvent) {
            // Resource bundle texts
            var sTextEnterJVBPNumber = this.oResourceBundle.getText("EnterJVBPNumber");
            var sTextPrimary = this.oResourceBundle.getText("Primary");
            var sTextPayout = this.oResourceBundle.getText("Payout");
            var sTextMail = this.oResourceBundle.getText("Mail");
            var sTextEMail = this.oResourceBundle.getText("EMail");
            var sTextNoStatement = this.oResourceBundle.getText("NoStatement");

            // var sTextBadAddress = this.oResourceBundle.getText("BadAddress");
            // var sTextSoldInterest = this.oResourceBundle.getText("SoldInterest");

            // Validation and error handling for the selected JVBP
            // var oValidatedComboBox = oEvent.getSource(),
            //     sSelectedKey = oValidatedComboBox.getSelectedKey(),
            //     sValue = oValidatedComboBox.getValue();
            // if (!sSelectedKey && sValue) {
            //     oValidatedComboBox.setValueState(ValueState.Error);
            //     oValidatedComboBox.setValueStateText(sTextEnterJVBPNumber);
            // } else {
            //     oValidatedComboBox.setValueState(ValueState.None);
            // }

            // Resetting radio texts, buttons and checkboxes
            this.getView().byId("Vname1").setText(""),
                this.getView().byId("Vname2").setText(""),
                this.getView().byId("Vname3").setText(""),
                this.getView().byId("Vemail").setText(""),
                this.getView().byId("Vaddress1").setText(""),
                this.getView().byId("Vaddress2").setText(""),
                this.getView().byId("Vcity").setText(""),
                this.getView().byId("Vstate").setText(""),
                this.getView().byId("Vpostalcode").setText(""),
                this.getView().byId("Vcountry").setText(""),
                this.getView().byId('radiobutton').setSelectedButton(false),
                this.getView().byId('nostatement').setSelected(false),
                // this.getView().byId('mail').setSelected(false),
                // this.getView().byId('badaddress').setSelected(false),
                // this.getView().byId('solidinterest').setSelected(false),
                this.getView().byId('emails').setSelected(false)


            // Performing asynchronous actions with BusyIndicator
            var that = this;

            that.getView().byId('nostatement').setEnabled(true),
                that.getView().byId('mail').setEnabled(true),
                that.getView().byId('energylink').setEnabled(true),
                that.getView().byId('emails').setEnabled(true)
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();

                // Getting data
                // var COMPANY_CODE = that.getView().byId("companyCode").getSelectedKey();
                // var JVBPNum = that.getView().byId("jvbpnumber").getSelectedKey();

                var COMPANY_CODE = that.getView().byId("companyCode").getValue();
                var JVBPNum = that.getView().byId("jvbpnumber").getValue();
                that.globalModel.companyCode = COMPANY_CODE;
                that.globalModel.JVBPnum = JVBPNum;

                // AJAX request
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/praJVBPDetails_cc_2022/" + JVBPNum,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        // Processing data and updating models
                        let PrimaryBADetails = data.data[0];
                        // that.byId("ownername").setSelectedKey(data.data[0].Name1)
                        var oModelPrimaryBADetails = new JSONModel(PrimaryBADetails);
                        oModelPrimaryBADetails.setSizeLimit(500);
                        that.getView().setModel(oModelPrimaryBADetails, "oModelPrimaryBADetails");
                        that.getView().getModel("oModelPrimaryBADetails").refresh();
                        that.getView().getModel("oModel").refresh();
                    },
                    error: function (e) {
                    },
                });

                // jQuery.ajax({
                //     type: "GET",
                //     headers: {
                //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                //     },
                //     contentType: "application/json",
                //     url: that.URL + "/jvbpinfodisplay?COMPANY_CODE=" + `'${COMPANY_CODE}'` + "&JV_BP_NUMBER=" + `'${JVBPNum}'`,
                //     dataType: "json",
                //     async: false,
                //     success: function (data) {
                //         let PraBADetails = data.data[0];
                //         let PraBADetailss = data.data.length;
                //         that.globalModel.PraBADetailss = PraBADetailss;
                //         var oModelPraBADetails = new JSONModel(PraBADetails);
                //         oModelPraBADetails.setSizeLimit(500);
                //         that.getView().setModel(oModelPraBADetails, "oModelPraBADetails");
                //     },
                //     error: function (e) {
                //     },
                // });

                // Calling another function
                that.OnLoadContactDetails();

                // Perform AJAX request to retrieve data
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/jvbpdelstatusdisplay?COMPANY_CODE=" + `'${COMPANY_CODE}'` + "&JV_BP_NUMBER=" + `'${JVBPNum}'`,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        that.responseData = data.data
                        // Processing data and updating models
                        if (!data.data.length == 0) {
                            let responseData = data.data;

                            let PraBADetails = data.data[0];
                            const DELIVERY_STATUS_ = [sTextPrimary, sTextPayout];
                            PraBADetails.SET_DELIVERY_STATUS_ = DELIVERY_STATUS_.findIndex(status => status == PraBADetails.COMM_ADD)
                            var setStatus = {};
                            const DELIVERY_STATUS = [sTextMail, sTextEMail, sTextNoStatement, "Energy Link"];
                            let response_PAYOUT_DELIVERY_STATUS = responseData.map(value => value.PAYOUT_DELIVERY_STATUS);
                            if (response_PAYOUT_DELIVERY_STATUS.includes("No Statement")) {
                                that.byId("mail").setEnabled(false);
                                that.byId("emails").setEnabled(false);
                                that.byId("energylink").setEnabled(false);
                            }
                            DELIVERY_STATUS.forEach((ele) => {
                                setStatus[ele] = response_PAYOUT_DELIVERY_STATUS.includes(ele)
                            });
                            PraBADetails.SET_DELIVERY_STATUS = setStatus;
                            // Function to extract true values and PAYOUT_DELIVERY_STATUS
                            that.PraBADetails = PraBADetails
                            var oModelStatusDetails = new JSONModel(PraBADetails);
                            oModelStatusDetails.setSizeLimit(500);
                            that.getView().setModel(oModelStatusDetails, "oModelStatusDetails");
                        } else {
                            //                         that.getView().byId('nostatement').setSelected(false),
                            // that.getView().byId('mail').setSelected(true),
                            // that.getView().byId('energylink').setSelected(false),
                            // that.getView().byId('emails').setSelected(false)
                            // that.getView().byId('nostatement').setEnabled(true),
                            // that.getView().byId('mail').setEnabled(true),
                            // that.getView().byId('energylink').setEnabled(true),
                            // that.getView().byId('emails').setEnabled(true)

                            let PraBADetails = [];
                            const DELIVERY_STATUS_ = [sTextPrimary];
                            PraBADetails.SET_DELIVERY_STATUS_ = 0
                            var setStatus = {};
                            const DELIVERY_STATUS = [sTextMail, sTextEMail, sTextNoStatement, "Energy Link"];
                            let response_PAYOUT_DELIVERY_STATUS = that.responseData.map(value => value.PAYOUT_DELIVERY_STATUS);

                            DELIVERY_STATUS.forEach((ele) => {
                                setStatus[ele] = response_PAYOUT_DELIVERY_STATUS.includes(ele)
                            });
                            PraBADetails.SET_DELIVERY_STATUS = setStatus;
                            // Function to extract true values and PAYOUT_DELIVERY_STATUS
                            that.PraBADetails = PraBADetails
                            var oModelStatusDetails = new JSONModel(PraBADetails);
                            oModelStatusDetails.setSizeLimit(500);
                            that.getView().setModel(oModelStatusDetails, "oModelStatusDetails");
                        }
                    },
                    error: function (e) {
                    },
                });
            });
            // Making certain UI elements visible
            // that.getView().byId("idedit").setVisible(true);
            // that.getView().byId("idsave").setVisible(true);

            var oVisible = that.globalModel.oUserPermissions.BUSINESS_PARTNER_PAYOUT_CONTACT_ADDRESS_EDIT_STATUS;
            that.getView().byId("idedit").setVisible(oVisible);
            var oVisiblePref = that.globalModel.oUserPermissions.BUSINESS_PARTNER_PAYOUT_CONTACT_PREFERENCE_EDIT_STATUS;
            that.getView().byId("idsave").setVisible(oVisiblePref);
        },

        //         onChangeOwnerName: function(oEvent){
        // // Resource bundle texts
        // var sTextEnterJVBPNumber = this.oResourceBundle.getText("EnterJVBPNumber");
        // var sTextPrimary = this.oResourceBundle.getText("Primary");
        // var sTextPayout = this.oResourceBundle.getText("Payout");
        // var sTextMail = this.oResourceBundle.getText("Mail");
        // var sTextEMail = this.oResourceBundle.getText("EMail");
        // var sTextNoStatement = this.oResourceBundle.getText("NoStatement");
        // // var sTextBadAddress = this.oResourceBundle.getText("BadAddress");
        // // var sTextSoldInterest = this.oResourceBundle.getText("SoldInterest");

        // // Validation and error handling for the selected JVBP
        // var oValidatedComboBox = oEvent.getSource(),
        //     sSelectedKey = oValidatedComboBox.getSelectedKey(),
        //     sValue = oValidatedComboBox.getValue();
        // if (!sSelectedKey && sValue) {
        //     oValidatedComboBox.setValueState(ValueState.Error);
        //     oValidatedComboBox.setValueStateText(sTextEnterJVBPNumber);
        // } else {
        //     oValidatedComboBox.setValueState(ValueState.None);
        // }

        // // Resetting radio texts, buttons and checkboxes
        // this.getView().byId("Vname1").setText(""),
        // this.getView().byId("Vname2").setText(""),
        // this.getView().byId("Vname3").setText(""),
        // this.getView().byId("Vemail").setText(""),
        // this.getView().byId("Vaddress1").setText(""),
        // this.getView().byId("Vaddress2").setText(""),
        // this.getView().byId("Vcity").setText(""),
        // this.getView().byId("Vstate").setText(""),
        // this.getView().byId("Vpostalcode").setText(""),
        // this.getView().byId("Vcountry").setText(""),
        // this.getView().byId('radiobutton').setSelectedButton(false),
        // this.getView().byId('nostatement').setSelected(false),
        // // this.getView().byId('mail').setSelected(false),
        // // this.getView().byId('badaddress').setSelected(false),
        // // this.getView().byId('solidinterest').setSelected(false),
        // this.getView().byId('emails').setSelected(false)

        // // Performing asynchronous actions with BusyIndicator
        // var that = this;
        // BusyIndicator.show(0);
        // setTimeout(function () {
        //     BusyIndicator.hide();

        //     // Getting data
        //     var COMPANY_CODE = that.getView().byId("companyCode").getSelectedKey();
        //     var JVBPNum = that.getView().byId("jvbpnumber").getSelectedKey();
        //     var JVBPName = that.getView().byId("ownername").getSelectedKey();
        //     that.globalModel.companyCode = COMPANY_CODE;
        //     that.globalModel.JVBPnum = JVBPNum;
        //     // AJAX request
        //     jQuery.ajax({
        //         type: "GET",
        //         headers: {
        //             auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //         },
        //         contentType: "application/json",
        //         url: that.URL + "/praJVBPDetailsbyname_cc_2022/" + JVBPName,
        //         dataType: "json",
        //         async: false,
        //         success: function (data) {
        //             // Processing data and updating models
        //             let PrimaryBADetails = data.data[0];
        //             that.byId("jvbpnumber").setSelectedKey(data.data[0].JointVenturePartner)
        //             that.globalModel.JVBPnum = data.data[0].JointVenturePartner;
        //             var oModelPrimaryBADetails = new JSONModel(PrimaryBADetails);
        //             oModelPrimaryBADetails.setSizeLimit(500);
        //             that.getView().setModel(oModelPrimaryBADetails, "oModelPrimaryBADetails");
        //             that.getView().getModel("oModelPrimaryBADetails").refresh();
        //             that.getView().getModel("oModel").refresh();
        //         },
        //         error: function (e) {
        //         },
        //     });

        //     // Calling another function
        //     that.OnLoadContactDetails();

        //     // Perform AJAX request to retrieve data
        //     jQuery.ajax({
        //         type: "GET",
        //         headers: {
        //             auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //         },
        //         contentType: "application/json",
        //         url: that.URL + "/jvbpdelstatusdisplay?COMPANY_CODE=" + `'${COMPANY_CODE}'` + "&JV_BP_NUMBER=" + `'${JVBPNum}'`,
        //         dataType: "json",
        //         async: false,
        //         success: function (data) {
        //             // Processing data and updating models
        //             if (!data.data.length == 0){
        //             let responseData = data.data;
        //             let PraBADetails = data.data[0];
        //             const DELIVERY_STATUS_ = [sTextPrimary, sTextPayout];
        //             PraBADetails.SET_DELIVERY_STATUS_ = DELIVERY_STATUS_.findIndex(status => status == PraBADetails.COMM_ADD)
        //             var setStatus = {};
        //             const DELIVERY_STATUS = [sTextMail, sTextEMail, sTextNoStatement];
        //             let response_PAYOUT_DELIVERY_STATUS = responseData.map(value => value.PAYOUT_DELIVERY_STATUS);
        //             DELIVERY_STATUS.forEach((ele) => {
        //                 setStatus[ele] = response_PAYOUT_DELIVERY_STATUS.includes(ele)
        //             });
        //             PraBADetails.SET_DELIVERY_STATUS = setStatus;
        //             var oModelStatusDetails = new JSONModel(PraBADetails);
        //             oModelStatusDetails.setSizeLimit(500);
        //             that.getView().setModel(oModelStatusDetails, "oModelStatusDetails");
        //         }
        //         },
        //         error: function (e) {
        //         },
        //     });
        // });
        // // Making certain UI elements visible
        // // that.getView().byId("idedit").setVisible(true);
        // // that.getView().byId("idsave").setVisible(true);
        // var oVisible =  that.globalModel.oUserPermissions.BUSINESS_PARTNER_PAYOUT_CONTACT_ADDRESS_EDIT_STATUS;
        // that.getView().byId("idedit").setVisible(oVisible);
        // var oVisiblePref =  that.globalModel.oUserPermissions.BUSINESS_PARTNER_PAYOUT_CONTACT_PREFERENCE_EDIT_STATUS;
        // that.getView().byId("idsave").setVisible(oVisiblePref);
        //         },

        /**
         * Loads contact details based on the global company code and JVBP number.
         *
         * @function
         * @private
         */
        OnLoadContactDetails: function () {
            var that = this;

            // Retrieving global company code and JVBP number
            let COMPANY_CODE = that.globalModel.companyCode
            let JVBPNum = that.globalModel.JVBPnum;

            // AJAX request to retrieve contact details
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/jvbpinfodisplay?COMPANY_CODE=" + `'${COMPANY_CODE}'` + "&JV_BP_NUMBER=" + `'${JVBPNum}'`,
                dataType: "json",
                async: false,
                success: function (data) {
                    // that.oldvalue= data.data[0];
                    if (!data.data.length == 0) {
                        that.oldvalue = JSON.parse(JSON.stringify(data.data[0]));
                    } else {
                        that.oldvalue = []
                    }

                    // Process the retrieved data
                    let PraBADetails = data.data[0];
                    let PraBADetailss = data.data.length;
                    // that.PraBADetailsold = PraBADetails
                    // Update global model with the total count of PraBADetails
                    that.globalModel.PraBADetailss = PraBADetailss;
                    that.globalModel.PraBADetailsold = PraBADetails
                    // Create and set a JSON model with the retrieved data
                    var oModelPraBADetails = new JSONModel(PraBADetails);
                    oModelPraBADetails.setSizeLimit(500);
                    that.getView().setModel(oModelPraBADetails, "oModelPraBADetails");
                },
                error: function (e) {
                },
            });
        },

        /**
         * Handles the change event for the Company Code selection.
         *
         * @function
         * @private
         * @param {object} oEvent - The event object triggered by the change.
         */
        onchangecompanycode: function (oEvent) {
            // var sTextValidCompanyCode = this.oResourceBundle.getText("ValidCompanyCode");

            // var oValidatedComboBox = oEvent.getSource(),
            //     sSelectedKey = oValidatedComboBox.getSelectedKey(),
            //     sValue = oValidatedComboBox.getValue();
            // if (!sSelectedKey && sValue) {
            //     oValidatedComboBox.setValueState(ValueState.Error);
            //     oValidatedComboBox.setValueStateText(sTextValidCompanyCode);
            // } else {
            //     oValidatedComboBox.setValueState(ValueState.None);
            // }

            var companycode = oEvent.getParameters().selectedItem.getTitle();
            var companycodename = oEvent.getParameters().selectedItem.getInfo();
            this.getView().byId("companyCode").setValue(companycode);

            // Performing asynchronous actions with BusyIndicator
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();

                // Retrieving selected Company Code and making AJAX request
                // let COMPANY_CODE = that.getView().byId("companyCode").getSelectedKey();
                let COMPANY_CODE = that.getView().byId("companyCode").getValue();
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/praJVBPNumber_cc_2022/" + COMPANY_CODE,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        // Process the retrieved data and update the model
                        var oModelJVBPNUM = new JSONModel(data.data);
                        oModelJVBPNUM.setSizeLimit(500);
                        that.getView().setModel(oModelJVBPNUM, "oModelJVBPNUM");

                        let emptydata = [];
                        var oModelStatusDetails = new JSONModel(emptydata);
                        that.getView().setModel(oModelStatusDetails, "oModelStatusDetails");
                        var oModelPraBADetails = new JSONModel(emptydata);
                        that.getView().setModel(oModelPraBADetails, "oModelPraBADetails");
                        var oModelPrimaryBADetails = new JSONModel(emptydata);
                        that.getView().setModel(oModelPrimaryBADetails, "oModelPrimaryBADetails");
                    },
                    error: function (e) {
                        console.log("error", e);
                    },
                });

                // Resetting selected JVBP number
                that.byId("jvbpnumber").setSelectedKey("")
            });
        },

        /**
         * Handles the saving of Payout Delivery Status.
         *
         * @function
         * @private
         */
        onsavedelivarystatus: function () {
            // Resource bundle text
            var sTextPayoutDelivaryStatus = this.oResourceBundle.getText("PayoutDelivaryStatus");

            // Object to store selected checkboxes
            let selectedCheckbox = {};
            selectedCheckbox[this.getView().byId('mail').getText()] = this.getView().byId('mail').getSelected()
            selectedCheckbox[this.getView().byId('nostatement').getText()] = this.getView().byId('nostatement').getSelected()
            // selectedCheckbox[this.getView().byId('badaddress').getText()] = this.getView().byId('badaddress').getSelected()
            // selectedCheckbox[this.getView().byId('solidinterest').getText()] = this.getView().byId('solidinterest').getSelected()
            selectedCheckbox[this.getView().byId('emails').getText()] = this.getView().byId('emails').getSelected()
            selectedCheckbox[this.getView().byId('energylink').getText()] = this.getView().byId('energylink').getSelected()

            // Retrieve selected Company Code, JVBP Number, and RadioButton value
            let selectedComCode = this.getView().byId("companyCode").getValue();
            let selectedJVNum = this.getView().byId("jvbpnumber").getValue();
            let radiobuttonval = sap.ui.getCore().byId(this.createId("radiobutton")).getSelectedButton();
            let selectedTrue = Object.keys(selectedCheckbox).filter(key => selectedCheckbox[key]);

            if (radiobuttonval == undefined || selectedTrue.length == 0) {
                MessageBox.error("Please select the Communication Address and Payment Preference")
            } else {
                // Array to store payload objects
                let payLoadArray = [];
                let radiobutton = sap.ui.getCore().byId(this.createId("radiobutton")).getSelectedButton().getText();
                // Iterate through selected checkboxes and create payload objects
                Object.keys(selectedCheckbox).forEach((key) => {
                    if (selectedCheckbox[key]) {
                        let payload = {
                            "COMPANY_CODE": selectedComCode,
                            "JV_BP_NUMBER": selectedJVNum,
                            "PAYOUT_DELIVERY_STATUS": key,
                            "COMM_ADD": radiobutton
                        }
                        payLoadArray.push(payload)
                    }
                })
                // console.log("payLoadArray", payLoadArray);

                // Convert payload array to JSON string
                let postData = JSON.stringify(payLoadArray);
                // let PraBADetails = this.PraBADetails
                // console.log("this.PraBADetails", this.PraBADetails);
                // Function to extract true values and PAYOUT_DELIVERY_STATUS
                let delverystatusarr = []
                payLoadArray.map(element => {
                    let delverystatus = element.PAYOUT_DELIVERY_STATUS
                    delverystatusarr.push(delverystatus)
                })

                // Constructing the payload
                let oPayLoad = []
                //  console.log("this.responseData", this.responseData);
                if (this.responseData.length == 0) {
                    oPayLoad = [
                        {

                            "CREATED_BY": this.globalModel.userinfoo,
                            "REQUEST_MODE": "NEW",
                            "DESCRIPTION": `Communication address have been added for JV BP No ${selectedJVNum} in Company Code ${selectedComCode}`,
                            "OLD_VALUE": "N/A",
                            "NEW_VALUE": radiobutton

                        },
                        {
                            "CREATED_BY": this.globalModel.userinfoo,
                            "REQUEST_MODE": "NEW",
                            "DESCRIPTION": `Payout Statement preferences have been added for JV BP No ${selectedJVNum} in Company Code ${selectedComCode}`,
                            "OLD_VALUE": "N/A",
                            "NEW_VALUE": delverystatusarr.toString()
                        }
                    ];

                } else {
                    function extractStatus(PraBADetails) {
                        var trueStatuses = [];
                        for (var status in PraBADetails.SET_DELIVERY_STATUS) {
                            if (PraBADetails.SET_DELIVERY_STATUS[status] === true) {
                                trueStatuses.push(status);
                            }
                        }
                        return {
                            trueStatuses: trueStatuses,
                            payoutDeliveryStatus: PraBADetails.COMM_ADD,
                            payoutDeliveryStatuss: PraBADetails.PAYOUT_DELIVERY_STATUS
                        };
                    }
                    // Extracted data
                    var extractedData = extractStatus(this.PraBADetails);
                    var trueStatuses = extractedData.trueStatuses.join(", ");  // Joining trueStatuses into a comma-separated string
                    var payoutDeliveryStatus = extractedData.payoutDeliveryStatus;
                    var payoutDeliveryStatuss = extractedData.payoutDeliveryStatuss
                    oPayLoad = [
                        {

                            "CREATED_BY": this.globalModel.userinfoo,
                            "REQUEST_MODE": "UPDATE",
                            "DESCRIPTION": `Communication address have been updated for JV BP No ${selectedJVNum} in Company Code ${selectedComCode}`,
                            "OLD_VALUE": payoutDeliveryStatus,
                            "NEW_VALUE": radiobutton

                        },
                        {
                            "CREATED_BY": this.globalModel.userinfoo,
                            "REQUEST_MODE": "UPDATE",
                            "DESCRIPTION": `Payout Statement preferences have been updated for JV BP No ${selectedJVNum} in Company Code ${selectedComCode}`,
                            "OLD_VALUE": payoutDeliveryStatuss,
                            "NEW_VALUE": trueStatuses
                        }
                    ];
                }
                //  console.log(oPayLoad);
                oPayLoad = oPayLoad.filter(log => log.OLD_VALUE !== log.NEW_VALUE && !(log.NEW_VALUE === "" && log.OLD_VALUE === "N/A"));

                // Function to create audit log entries

                let that = this
                // AJAX request to save Payout Delivery Status
                $.ajax({
                    url: this.URL + `/jvbpdelstatusadd?CREATED_BY=${this.globalModel.userinfoo}`,
                    type: 'POST',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: 'application/json; charset=utf-8',
                    dataType: 'json',
                    data: postData,
                    success: function (response) {
                        // Display success message
                        MessageToast.show(sTextPayoutDelivaryStatus);


                        $.ajax({
                            url: that.URL + "/postAuditLogs",
                            type: 'POST',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: 'application/json; charset=utf-8',
                            dataType: 'json',
                            data: JSON.stringify(oPayLoad),
                            success: function (response) {
                                //  console.log("response", response);

                            },
                            error: function (e) {
                                // console.log("e", e);
                                console.log("e.res", e.responseText);
                                MessageBox.error(e.responseText);

                            }
                        });
                    },
                    error: function (e) {
                    }
                });
            }
        },

        /**
         * Handles the saving of Business Partner details.
         *
         * @function
         * @private
         */
        onSaveBusinessPartnerAdd: function () {
            // Resource bundle text
            var sTextPayoutDetailsadded = this.oResourceBundle.getText("PayoutDetailsadded");
            let company = this.getView().byId("companycode").getValue()
            let jvnumber = this.getView().byId("jvnum").getValue()
            // Gather data from input fields
            var data = [{
                COMPANY_CODE: this.getView().byId("companycode").getValue(),
                JV_BP_NUMBER: this.getView().byId("jvnum").getValue(),
                NAME_1: this.getView().byId("name1").getValue(),
                NAME_2: this.getView().byId("name2").getValue(),
                NAME_3: this.getView().byId("name3").getValue(),
                E_MAIL: this.getView().byId("email").getValue(),
                ADDRESS_1: this.getView().byId("address1").getValue(),
                ADDRESS_2: this.getView().byId("address2").getValue(),
                CITY: this.getView().byId("city").getValue(),
                STATE: this.getView().byId("state").getValue(),
                POSTAL_CODE: this.getView().byId("postalcode").getValue(),
                COUNTRY: this.getView().byId("country").getValue()
            }]

            if (!data.NAME_1 || !data.NAME_2 || !data.POSTAL_CODE || !data.ADDRESS_1 || !data.ADDRESS_2) {
                MessageBox.error("Mandatory fields should not be empty")
            } else {
            let that = this;
            let oPayLoad = [{
                "CREATED_BY": that.user,
                "REQUEST_MODE": "NEW",
                "DESCRIPTION": `Business Partner ${jvnumber} Name 1 details have been created`,
                "OLD_VALUE": "N/A",
                "NEW_VALUE": data[0].NAME_1
            }, {
                "CREATED_BY": that.user,
                "REQUEST_MODE": "NEW",
                "DESCRIPTION": `Business Partner ${jvnumber} Name 2 details have been created`,
                "OLD_VALUE": "N/A",
                "NEW_VALUE": data[0].NAME_2
            },
            {
                "CREATED_BY": that.user,
                "REQUEST_MODE": "NEW",
                "DESCRIPTION": `Business Partner ${jvnumber} Name 3 details have been created`,
                "OLD_VALUE": "N/A",
                "NEW_VALUE": data[0].NAME_3
            }, {
                "CREATED_BY": that.user,
                "REQUEST_MODE": "NEW",
                "DESCRIPTION": `Business Partner ${jvnumber} Email details have been created`,
                "OLD_VALUE": "N/A",
                "NEW_VALUE": data[0].E_MAIL
            },
            {
                "CREATED_BY": that.user,
                "REQUEST_MODE": "NEW",
                "DESCRIPTION": `Business Partner ${jvnumber} Address 1 details have been created`,
                "OLD_VALUE": "N/A",
                "NEW_VALUE": data[0].ADDRESS_1
            }, {
                "CREATED_BY": that.user,
                "REQUEST_MODE": "NEW",
                "DESCRIPTION": `Business Partner ${jvnumber} Address 2 details have been created`,
                "OLD_VALUE": "N/A",
                "NEW_VALUE": data[0].ADDRESS_2
            },
            {
                "CREATED_BY": that.user,
                "REQUEST_MODE": "NEW",
                "DESCRIPTION": `Business Partner ${jvnumber} City details have been created`,
                "OLD_VALUE": "N/A",
                "NEW_VALUE": data[0].CITY
            }, {
                "CREATED_BY": that.user,
                "REQUEST_MODE": "NEW",
                "DESCRIPTION": `Business Partner ${jvnumber} State details have been created`,
                "OLD_VALUE": "N/A",
                "NEW_VALUE": data[0].STATE
            },
            {
                "CREATED_BY": that.user,
                "REQUEST_MODE": "NEW",
                "DESCRIPTION": `Business Partner ${jvnumber} Postal Code details have been created`,
                "OLD_VALUE": "N/A",
                "NEW_VALUE": data[0].POSTAL_CODE
            }, {
                "CREATED_BY": that.user,
                "REQUEST_MODE": "NEW",
                "DESCRIPTION": `Business Partner ${jvnumber} Country details have been created`,
                "OLD_VALUE": "N/A",
                "NEW_VALUE": data[0].COUNTRY
            }];

            oPayLoad = oPayLoad.filter(log => log.OLD_VALUE !== log.NEW_VALUE);
            // Convert data to JSON string
            let postData = JSON.stringify(data);

            // AJAX request to save Business Partner details

            $.ajax({
                url: that.URL + `/jvbpinfoadd?CREATED_BY=${this.globalModel.userinfoo}`,
                type: 'POST',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: 'application/json; charset=utf-8',
                data: postData,
                success: function (response) {
                    // Display success message and reload contact details
                    MessageToast.show(sTextPayoutDetailsadded);
                    that.OnLoadContactDetails();
                    $.ajax({
                        url: that.URL + "/postAuditLogs",
                        type: 'POST',
                        headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                        },
                        contentType: 'application/json; charset=utf-8',
                        dataType: 'json',
                        data: JSON.stringify(oPayLoad),
                        success: function (response) {
                            //  console.log("response", response);

                        },
                        error: function (e) {
                            // console.log("e", e);
                            console.log("e.res", e.responseText);
                            MessageBox.error(e.responseText);

                        }
                    });
                },
                error: function (e) {
                }
            });

            // Destroy the Business Partner add view
            this.byId("businesspartner_add").destroy();
            this.pErrorLogPopover = undefined;
        }
        },

        /**
         * Fetches and loads the available Company Codes.
         *
         * @function
         * @private
         */
        onCompanyCodeGet: function () {
            var that = this;
            // Show BusyIndicator during the AJAX request
            BusyIndicator.show(0);
            setTimeout(function () {
                // Hide BusyIndicator after a delay
                BusyIndicator.hide();

                // AJAX request to fetch Company Codes
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/pracompanycode_cc_2022",
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        that.globalModel.odatacompanycode = data.data
                        var oModelPayoutCompanyName = new JSONModel(data);
                        that.getView().setModel(oModelPayoutCompanyName, "oModelPayoutCompanyName");

                        // Clear the selected radio button
                        that.getView().byId('radiobutton').setSelectedButton(false);
                    },
                    error: function (e) {
                    },
                });
            });
        },

        /**
         * Handles the button press event to either add or edit a business partner.
         *
         * @function
         * @private
         */
        onpressadd: function () {
            // Get the length of data from the global model
            var datalength = this.globalModel.PraBADetailss;

            // Check if there is no data, then open the add or edit business partner fragment accordingly
            if (datalength == 0) {
                var oView = this.getView();
                var that = this;

                // Load the add business partner fragment
                if (!that.pErrorLogPopover) {
                    that.pErrorLogPopover = Fragment.load({
                        id: oView.getId(),
                        name: "payoutdev.view.businesspartner_add",
                        controller: that
                    }).then(function (oDialog) {
                        oView.addDependent(oDialog);
                        return oDialog;
                    });
                }

                // Open the add business partner fragment
                that.pErrorLogPopover.then(function (oDialog) {
                    oDialog.open();
                });
            } else {
                // If data exists, open the edit business partner fragment
                var oView = this.getView();
                var that = this;

                // Load the edit business partner fragment
                if (!that.pErrorLogPopover) {
                    that.pErrorLogPopover = Fragment.load({
                        id: oView.getId(),
                        name: "payoutdev.view.businesspartner_edit",
                        controller: that
                    }).then(function (oDialog) {
                        oView.addDependent(oDialog);
                        return oDialog;
                    });
                }

                // Open the edit business partner fragment
                that.pErrorLogPopover.then(function (oDialog) {
                    oDialog.open();
                });
            }
        },

        /**
 * Closes the Business Partner Add dialog and cleans up resources.
 *
 * @function
 * @private
 */
        onCloseBusinessPartnerAdd: function () {
            // Destroy the Business Partner Add dialog
            this.byId("businesspartner_add").destroy();

            // Reset the popover variable
            this.pErrorLogPopover = undefined;
        },

        /**
 * Closes the Business Partner Edit dialog and cleans up resources.
 *
 * @function
 * @private
 */
        onCloseBusinessPartnerEdit: function () {
            // Destroy the Business Partner Edit dialog
            this.byId("businesspartner_edit").destroy();

            // Reset the popover variable
            this.pErrorLogPopover = undefined;
        },

        /**
         * Handles the saving of edited Business Partner details.
         *
         * @function
         * @private
         */
        onSaveBusinessPartnerEdit: function (oEvent) {
            var that = this; 
            var sTextPayoutDetailsupdated = that.oResourceBundle.getText("PayoutDetailsupdated");
            let COMPANY_CODE = this.getView().byId("idcompanycode").getSelectedKey()
            let JV_BP_NUMBER = this.getView().byId("idjvnum").getSelectedKey()
            // Prepare data for the PUT request
            let data = {
                condition: {
                    COMPANY_CODE: this.getView().byId("idcompanycode").getValue(),
                    JV_BP_NUMBER: this.getView().byId("idjvnum").getValue()
                },
                requestBody: {
                    NAME_1: this.getView().byId("idname1").getValue(),
                    NAME_2: this.getView().byId("idname2").getValue(),
                    NAME_3: this.getView().byId("idname3").getValue(),
                    E_MAIL: this.getView().byId("idemail").getValue(),
                    ADDRESS_1: this.getView().byId("idaddress1").getValue(),
                    ADDRESS_2: this.getView().byId("idaddress2").getValue(),
                    CITY: this.getView().byId("idcity").getValue(),
                    STATE: this.getView().byId("idstate").getValue(),
                    POSTAL_CODE: this.getView().byId("idpostalcode").getValue(),
                    COUNTRY: this.getView().byId("idcountry").getValue()
                }
            }
            
            if (!data.requestBody.NAME_1 || !data.requestBody.NAME_2 || !data.requestBody.POSTAL_CODE || !data.requestBody.ADDRESS_1 || !data.requestBody.ADDRESS_2) {
                MessageBox.error("Mandatory fields should not be empty")
            } else {
            let oPayLoad = [{
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Business Partner ${JV_BP_NUMBER} Name 1 details have been updated`,
                "OLD_VALUE": that.oldvalue.NAME_1,
                "NEW_VALUE": data.requestBody.NAME_1
            }, {
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Business Partner ${JV_BP_NUMBER} Name 2 details have been updated`,
                "OLD_VALUE": that.oldvalue.NAME_2,
                "NEW_VALUE": data.requestBody.NAME_2
            },
            {
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Business Partner ${JV_BP_NUMBER} Name 3 details have been updated`,
                "OLD_VALUE": that.oldvalue.NAME_3,
                "NEW_VALUE": data.requestBody.NAME_3
            }, {
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Business Partner ${JV_BP_NUMBER} Email details have been updated`,
                "OLD_VALUE": that.oldvalue.E_MAIL,
                "NEW_VALUE": data.requestBody.E_MAIL
            },
            {
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Business Partner ${JV_BP_NUMBER} Address 1 details have been updated`,
                "OLD_VALUE": that.oldvalue.ADDRESS_1,
                "NEW_VALUE": data.requestBody.ADDRESS_1
            }, {
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Business Partner ${JV_BP_NUMBER} Address 2 details have been updated`,
                "OLD_VALUE": that.oldvalue.ADDRESS_2,
                "NEW_VALUE": data.requestBody.ADDRESS_2
            },
            {
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Business Partner ${JV_BP_NUMBER} City details have been updated`,
                "OLD_VALUE": that.oldvalue.CITY,
                "NEW_VALUE": data.requestBody.CITY
            }, {
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Business Partner ${JV_BP_NUMBER} State details have been updated`,
                "OLD_VALUE": that.oldvalue.STATE,
                "NEW_VALUE": data.requestBody.STATE
            },
            {
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Business Partner ${JV_BP_NUMBER} Postal Code details have been updated`,
                "OLD_VALUE": that.oldvalue.POSTAL_CODE,
                "NEW_VALUE": data.requestBody.POSTAL_CODE
            }, {
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Business Partner ${JV_BP_NUMBER} Country details have been updated`,
                "OLD_VALUE": that.oldvalue.COUNTRY,
                "NEW_VALUE": data.requestBody.COUNTRY
            }];
            //   console.log("oPayLoad", oPayLoad);
            oPayLoad = oPayLoad.filter(log => log.OLD_VALUE !== log.NEW_VALUE);

            // Convert data to JSON string
            let postData = JSON.stringify(data);

            // AJAX request to update Business Partner details
            $.ajax({
                url: that.URL + `/jvbpinfoupdate?CREATED_BY=${this.globalModel.userinfoo}`,
                type: 'PUT',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: 'application/json; charset=utf-8',
                dataType: 'json',
                data: postData,
                success: function (response) {
                    // Display success message and reload contact details
                    MessageToast.show(sTextPayoutDetailsupdated);
                    that.OnLoadContactDetails();
                    $.ajax({
                        url: that.URL + "/postAuditLogs",
                        type: 'POST',
                        headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                        },
                        contentType: 'application/json; charset=utf-8',
                        dataType: 'json',
                        data: JSON.stringify(oPayLoad),
                        success: function (response) {
                            //  console.log("response", response);

                        },
                        error: function (e) {
                            // console.log("e", e);
                            console.log("e.res", e.responseText);
                            MessageBox.error(e.responseText);

                        }
                    });
                },
                error: function (e) {
                }
            });

            // Destroy the Business Partner Edit dialog
            this.byId("businesspartner_edit").destroy();

            // Reset the popover variable
            this.pErrorLogPopover = undefined;
        }
        },


        //     // Last used funtion for Payout Statement Preferences
        //     onPressCheckbox: function(oEvent) {
        //         var sSelectedKey = oEvent.getSource().getText();

        //         // Function to enable/disable checkboxes based on the selected key
        //         function setCheckboxEnabled(checkbox, enabled) {
        //             checkbox.setEnabled(enabled);
        //             checkbox.setSelected(enabled && checkbox.getSelected()); // If disabled, unselect
        //         }

        //         // Function to uncheck a checkbox
        // function uncheckCheckbox(checkbox) {
        //     setCheckboxEnabled(checkbox, false);
        // }

        //         switch (sSelectedKey) {
        //             case "Mail":
        //                 this.badflag = 0;
        //                 if (this.byId("emails").getSelected() && this.emailflag === 1) {
        //                     if (this.mailflag === 1) {
        //                         this.byId("emails").setSelected(false);
        //                     setCheckboxEnabled(this.byId("nostatement"), true);
        //                     setCheckboxEnabled(this.byId("badaddress"), true);
        //                     setCheckboxEnabled(this.byId("solidinterest"), true);
        //                     this.mailflag = 0;
        //                     this.emailflag = 0;
        //                     this.badflag = 0;
        //                     } 
        //                 } else {
        //                 // If Mail is checked, disable No Statement, Bad Address, and Sold Interest; otherwise, enable them
        //                 if (oEvent.getParameter("selected")) {
        //                     this.mailflag = 1;
        //                     if (this.byId("badaddress").getSelected() == true) {
        //                         this.byId("badaddress").setSelected(true); 
        //                     } else {
        //                     setCheckboxEnabled(this.byId("nostatement"), false);
        //                     setCheckboxEnabled(this.byId("badaddress"), false);
        //                     setCheckboxEnabled(this.byId("solidinterest"), false);
        //                     }
        //                     if (this.byId("emails").getSelected()) {
        //                         // Add your conditions here for enabling Mail
        //                         setCheckboxEnabled(this.byId("badaddress"), true);
        //                     }


        //                 } else {
        //                     // Handle the unselected state for Mail
        //                     // This could involve enabling other checkboxes or resetting some values
        //                     // setCheckboxEnabled(this.byId("emails"), true);
        //                     // setCheckboxEnabled(this.byId("nostatement"), true);
        //                     // setCheckboxEnabled(this.byId("badaddress"), true);
        //                     // setCheckboxEnabled(this.byId("solidinterest"), true);

        //                     if (this.byId("emails").getSelected() && this.byId("badaddress").getSelected()) {

        //                     } else {

        //                     if (!this.byId("emails").getSelected()) {
        //                         // Add your conditions here for enabling Mail
        //                     this.byId("emails").setSelected(false);
        //                     setCheckboxEnabled(this.byId("nostatement"), true);
        //                     setCheckboxEnabled(this.byId("badaddress"), true);
        //                     setCheckboxEnabled(this.byId("solidinterest"), true);
        //                     this.mailflag = 0;
        //                     this.emailflag = 0;
        //                     this.badflag = 0;
        //                     } else {
        //                         // if (this.byId("emails").getSelected()) {} else {
        //                         // Add your conditions here for enabling Mail
        //                     this.byId("emails").setSelected(false);
        //                     setCheckboxEnabled(this.byId("nostatement"), true);
        //                     setCheckboxEnabled(this.byId("badaddress"), true);
        //                     setCheckboxEnabled(this.byId("solidinterest"), true);
        //                     this.mailflag = 0;
        //                     this.emailflag = 0;
        //                     this.badflag = 0;
        //                     }}
        //                 //}
        //                 }}
        //                 break;
        //             case "E-Mail":
        //                 // If Email is checked, disable No Statement and Sold Interest; otherwise, enable them
        //                 if (oEvent.getParameter("selected")) {
        //                     this.emailflag = 1;
        //                     if (this.badflag === 1) {
        //                         this.emailflag = 0;
        //                     }
        //                     setCheckboxEnabled(this.byId("nostatement"), false);
        //                     setCheckboxEnabled(this.byId("solidinterest"), false);

        //                 } else {
        //                     // Handle the unselected state for Email
        //                     // This could involve enabling other checkboxes or resetting some values
        //                     if (this.byId("badaddress").getSelected()){
        //                         this.emailflag = 1
        //                     }
        //                     if (this.byId("badaddress").getSelected() && this.byId("mail").getSelected()) {
        //                             setCheckboxEnabled(this.byId("mail"), true);
        //                     setCheckboxEnabled(this.byId("nostatement"), true);
        //                     setCheckboxEnabled(this.byId("badaddress"), true);
        //                     setCheckboxEnabled(this.byId("solidinterest"), true);
        //                     this.byId("mail").setSelected(false);
        //                     this.byId("emails").setSelected(false);
        //                     this.byId("badaddress").setSelected(false);
        //                     this.mailflag = 0;
        //                     this.emailflag = 0;
        //                     this.badflag = 0;
        //                         } else if (this.byId("badaddress").getSelected()){
        //                             if (this.emailflag === 1 && this.badflag === 1){
        //                             } else {
        //                             setCheckboxEnabled(this.byId("mail"), true);
        //                             setCheckboxEnabled(this.byId("nostatement"), true);
        //                             setCheckboxEnabled(this.byId("badaddress"), true);
        //                             setCheckboxEnabled(this.byId("solidinterest"), true);
        //                             this.byId("mail").setSelected(false);
        //                             this.byId("emails").setSelected(false);
        //                             this.byId("badaddress").setSelected(false);
        //                             this.mailflag = 0;
        //                             this.emailflag = 0;
        //                             this.badflag = 0;
        //                             }
        //                         } 
        //                         else if (this.byId("mail").getSelected()) {
        //                         if (this.emailflag === 1 && this.mailflag === 1){
        //                         } else if (this.emailflag === 1) {
        //                             setCheckboxEnabled(this.byId("mail"), true);
        //                     setCheckboxEnabled(this.byId("nostatement"), true);
        //                     setCheckboxEnabled(this.byId("badaddress"), true);
        //                     setCheckboxEnabled(this.byId("solidinterest"), true);
        //                     this.byId("mail").setSelected(false);
        //                     this.byId("emails").setSelected(false);
        //                     this.byId("badaddress").setSelected(false);
        //                     this.mailflag = 0;
        //                     this.emailflag = 0;
        //                     this.badflag = 0;
        //                         }
        //                         } else {
        //                             setCheckboxEnabled(this.byId("mail"), true);
        //                     setCheckboxEnabled(this.byId("nostatement"), true);
        //                     setCheckboxEnabled(this.byId("badaddress"), true);
        //                     setCheckboxEnabled(this.byId("solidinterest"), true);
        //                     this.byId("mail").setSelected(false);
        //                     this.byId("emails").setSelected(false);
        //                     this.byId("badaddress").setSelected(false);
        //                     this.mailflag = 0;
        //                     this.emailflag = 0;
        //                     this.badflag = 0;
        //                         }
        //                     // If Email is unchecked, enable Mail if conditions are met
        //             // if (!this.byId("mail").getSelected()) {
        //             //     // Add your conditions here for enabling Mail
        //             //     setCheckboxEnabled(this.byId("mail"), true);
        //             //     setCheckboxEnabled(this.byId("nostatement"), true);
        //             //          setCheckboxEnabled(this.byId("badaddress"), true);
        //             //          setCheckboxEnabled(this.byId("solidinterest"), true);
        //             //}
        //                 }
        //                 break;
        //             case "No Statement":
        //                 // If No Statement is checked, disable all others; otherwise, enable all others
        //                 if (oEvent.getParameter("selected")) {
        //                     setCheckboxEnabled(this.byId("mail"), false);
        //                     setCheckboxEnabled(this.byId("emails"), false);
        //                     setCheckboxEnabled(this.byId("badaddress"), false);
        //                     setCheckboxEnabled(this.byId("solidinterest"), false);
        //                 } else {
        //                     // Handle the unselected state for No Statement
        //                     // This could involve enabling other checkboxes or resetting some values
        //                     setCheckboxEnabled(this.byId("emails"), true);
        //                     setCheckboxEnabled(this.byId("mail"), true);
        //                     setCheckboxEnabled(this.byId("badaddress"), true);
        //                     setCheckboxEnabled(this.byId("solidinterest"), true);
        //                 }
        //                 break;
        //             case "Bad Address":
        //                 if (this.byId("emails").getSelected() && this.emailflag === 1) {
        //                    this.badflag = 0; 
        //                 } else {
        //                 // If Bad Address is checked, disable Mail, No Statement, and Sold Interest; otherwise, enable them
        //                 if (oEvent.getParameter("selected")) {
        //                     this.badflag = 1;
        //                     if (this.byId("mail").getSelected() == true) {
        //                         this.byId("mail").setSelected(true); 
        //                     } else {
        //                     setCheckboxEnabled(this.byId("mail"), false);
        //                     setCheckboxEnabled(this.byId("nostatement"), false);
        //                     setCheckboxEnabled(this.byId("solidinterest"), false);
        //                     }
        //                     if (this.byId("emails").getSelected()) {
        //                         // Add your conditions here for enabling Mail
        //                         setCheckboxEnabled(this.byId("mail"), true);
        //                     }
        //                 } else {
        //                     // Handle the unselected state for Bad Address
        //                     // This could involve enabling other checkboxes or resetting some values
        //                     // setCheckboxEnabled(this.byId("mail"), true);
        //                     // setCheckboxEnabled(this.byId("nostatement"), true);
        //                     // setCheckboxEnabled(this.byId("solidinterest"), true);
        //                     if (this.byId("emails").getSelected() && this.byId("mail").getSelected()) {
        //                         this.badflag = 0;
        //                     } else {
        //                     if (!this.byId("emails").getSelected()) {
        //                         // Add your conditions here for enabling Mail
        //                         setCheckboxEnabled(this.byId("mail"), true);
        //                         this.byId("emails").setSelected(false);
        //                          setCheckboxEnabled(this.byId("nostatement"), true);
        //                      setCheckboxEnabled(this.byId("solidinterest"), true);
        //                      this.mailflag = 0;
        //                     this.emailflag = 0;
        //                     this.badflag = 0;
        //                     } else {
        //                         if (this.byId("emails").getSelected()) {
        //                             if (this.badflag === 1) {
        //                                 setCheckboxEnabled(this.byId("mail"), true);
        //                                 this.byId("emails").setSelected(false);
        //                                  setCheckboxEnabled(this.byId("nostatement"), true);
        //                              setCheckboxEnabled(this.byId("solidinterest"), true);
        //                              this.mailflag = 0;
        //                     this.emailflag = 0;
        //                     this.badflag = 0;
        //                             }
        //                         } else { 
        //                         // Add your conditions here for enabling Mail
        //                         setCheckboxEnabled(this.byId("mail"), true);
        //                         this.byId("emails").setSelected(false);
        //                          setCheckboxEnabled(this.byId("nostatement"), true);
        //                      setCheckboxEnabled(this.byId("solidinterest"), true);
        //                      this.mailflag = 0;
        //                     this.emailflag = 0;
        //                     this.badflag = 0;

        //                 }}
        //             }}
        //         }
        //                 break;
        //             case "Sold Interest":
        //                 // If Sold Interest is checked, disable all others; otherwise, enable all others
        //                 if (oEvent.getParameter("selected")) {
        //                     setCheckboxEnabled(this.byId("mail"), false);
        //                     setCheckboxEnabled(this.byId("emails"), false);
        //                     setCheckboxEnabled(this.byId("nostatement"), false);
        //                     setCheckboxEnabled(this.byId("badaddress"), false);
        //                 } else {
        //                     // Handle the unselected state for Sold Interest
        //                     // This could involve enabling other checkboxes or resetting some values
        //                     setCheckboxEnabled(this.byId("emails"), true);
        //                     setCheckboxEnabled(this.byId("mail"), true);
        //                     setCheckboxEnabled(this.byId("badaddress"), true);
        //                     setCheckboxEnabled(this.byId("nostatement"), true);
        //                 }
        //                 break;
        //             default:
        //                 break;
        //         }
        //     },

        onResetfilter: function () {
            let that = this;
            that.byId("jvbpnumber").setValue();
            that.byId("companyCode").setValue();
            let data = [];
            var oModelPrimaryBADetails = new JSONModel(data);
            that.getView().setModel(oModelPrimaryBADetails, "oModelPrimaryBADetails");
            var oModelPraBADetails = new JSONModel(data);
            that.getView().setModel(oModelPraBADetails, "oModelPraBADetails");
            var oModelStatusDetails = new JSONModel(data);
            that.getView().setModel(oModelStatusDetails, "oModelStatusDetails");
        },

        onPressCheckbox: function (oEvent) {
            var sSelectedKey = oEvent.getSource().getText()

            // Function to enable/disable checkboxes based on the selected key
            function setCheckboxEnabled(checkbox, enabled) {
                checkbox.setEnabled(enabled);
                checkbox.setSelected(enabled && checkbox.getSelected()); // If disabled, unselect
            }

            // Function to uncheck a checkbox
            function uncheckCheckbox(checkbox) {
                setCheckboxEnabled(checkbox, false);
            }

            switch (sSelectedKey) {
                case "No Statement":
                    // If No Statement is checked, disable all others; otherwise, enable all others
                    if (oEvent.getParameter("selected")) {
                        setCheckboxEnabled(this.byId("mail"), false);
                        setCheckboxEnabled(this.byId("emails"), false);
                        setCheckboxEnabled(this.byId("energylink"), false);
                    } else {
                        // Handle the unselected state for No Statement
                        // This could involve enabling other checkboxes or resetting some values
                        setCheckboxEnabled(this.byId("emails"), true);
                        setCheckboxEnabled(this.byId("mail"), true);
                        setCheckboxEnabled(this.byId("energylink"), true);
                    }
                    break;
                default:
                    break;
            }
        },

        onPostAuditLogs: function (oPayLoad) {
            var that = this;
            let postauditlogs = [{
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": oPayLoad.sMode,
                "DESCRIPTION": oPayLoad.sDescription,
                "OLD_VALUE": oPayLoad.sOldValue,
                "NEW_VALUE": oPayLoad.sNewValue
            }
            ]

            $.ajax({
                url: that.URL + "/postAuditLogs",
                type: 'POST',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: 'application/json; charset=utf-8',
                dataType: 'json',
                data: JSON.stringify(postauditlogs),
                success: function (response) {
                    //  console.log("response", response);

                },
                error: function (e) {
                    // console.log("e", e);
                    console.log("e.res", e.responseText);
                    MessageBox.error(e.responseText);

                }
            });
        },

        onPressCompanyCode: function (oEvent) {
            this._pValueHelpDialogCC = undefined;
            var oView = this.getView();
            this._sInputId = oEvent.getSource().getId();

            // create value help dialog
            if (!this._pValueHelpDialogCC) {
                this._pValueHelpDialogCC = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.companycodelist",
                    controller: this
                }).then(function (oValueHelpDialog) {
                    oView.addDependent(oValueHelpDialog);
                    return oValueHelpDialog;
                });
            }

            // open value help dialog
            this._pValueHelpDialogCC.then(function (oValueHelpDialog) {
                oValueHelpDialog.open();
            });
        },
        onPressCountryfragment:function(oEvent){
            this.onGetCountry()
            this._pValueHelpDialogCC = undefined;
            var oView = this.getView(oEvent);
            this._sInputId = oEvent.getSource().getId();
            // create value help dialog
            if (!this._pValueHelpDialogCC) {
                this._pValueHelpDialogCC = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.countrylist",
                    controller: this
                }).then(function (oValueHelpDialog) {
                    oView.addDependent(oValueHelpDialog);
                    return oValueHelpDialog;
                });
            }

            // open value help dialog
            this._pValueHelpDialogCC.then(function (oValueHelpDialog) {
                oValueHelpDialog.open();
               
            });
           
        },
        onPressstatefragment:function(oEvent){
           if (this.getView().byId("idcountry").getValue() === "") {
            MessageBox.warning("Please Select Country")
           }
           else{
            this._pValueHelpDialogCC = undefined;
            var oView = this.getView(oEvent);
            this._sInputId = oEvent.getSource().getId();
            // create value help dialog
            if (!this._pValueHelpDialogCC) {
                this._pValueHelpDialogCC = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.state",
                    controller: this
                }).then(function (oValueHelpDialog) {
                    oView.addDependent(oValueHelpDialog);
                    return oValueHelpDialog;
                });
            }

            // open value help dialog
            this._pValueHelpDialogCC.then(function (oValueHelpDialog) {
                oValueHelpDialog.open();
            });
           }
            
        },
        onPresscityfragment:function(oEvent){
            if (this.getView().byId("idstate").getValue() === "") {
                MessageBox.warning("Please Select State")
               }
               else{
                this._pValueHelpDialogCC = undefined;
                var oView = this.getView(oEvent);
                this._sInputId = oEvent.getSource().getId();
                // create value help dialog
                if (!this._pValueHelpDialogCC) {
                    this._pValueHelpDialogCC = Fragment.load({
                        id: oView.getId(),
                        name: "payoutdev.view.city",
                        controller: this
                    }).then(function (oValueHelpDialog) {
                        oView.addDependent(oValueHelpDialog);
                        return oValueHelpDialog;
                    });
                }
    
                // open value help dialog
                this._pValueHelpDialogCC.then(function (oValueHelpDialog) {
                    oValueHelpDialog.open();
                });
               }
          
        },
        onPressCountryfragmentadd:function(oEvent){

            this._pValueHelpDialogCC = undefined;
            var oView = this.getView(oEvent);
            this._sInputId = oEvent.getSource().getId();
            if (!this._pValueHelpDialogCC) {
                this._pValueHelpDialogCC = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.countryadd",
                    controller: this
                }).then(function (oValueHelpDialog) {
                    oView.addDependent(oValueHelpDialog);
                    return oValueHelpDialog;
                });
            }

            // open value help dialog
            this._pValueHelpDialogCC.then(function (oValueHelpDialog) {
                oValueHelpDialog.open();
            });
        },
        onPressstatefragmentadd:function(oEvent){
            if (this.getView().byId("country").getValue() === "") {
                MessageBox.warning("Please Select Country")
               }
               else{
                this._pValueHelpDialogCC = undefined;
                var oView = this.getView(oEvent);
                this._sInputId = oEvent.getSource().getId();
                if (!this._pValueHelpDialogCC) {
                    this._pValueHelpDialogCC = Fragment.load({
                        id: oView.getId(),
                        name: "payoutdev.view.stateadd",
                        controller: this
                    }).then(function (oValueHelpDialog) {
                        oView.addDependent(oValueHelpDialog);
                        return oValueHelpDialog;
                    });
                }
    
                // open value help dialog
                this._pValueHelpDialogCC.then(function (oValueHelpDialog) {
                    oValueHelpDialog.open();
                });
               }
           
        },
        onPresscityfragmentadd:function(oEvent){
            if (this.getView().byId("state").getValue() === "") {
                MessageBox.warning("Please Select State")
               }
               else{
                this._pValueHelpDialogCC = undefined;
                var oView = this.getView(oEvent);
                this._sInputId = oEvent.getSource().getId();
                if (!this._pValueHelpDialogCC) {
                    this._pValueHelpDialogCC = Fragment.load({
                        id: oView.getId(),
                        name: "payoutdev.view.cityadd",
                        controller: this
                    }).then(function (oValueHelpDialog) {
                        oView.addDependent(oValueHelpDialog);
                        return oValueHelpDialog;
                    });
                }
    
                // open value help dialog
                this._pValueHelpDialogCC.then(function (oValueHelpDialog) {
                    oValueHelpDialog.open();
                });
               }
          
        },
        // onchangecompanycode: function(oEvent) {
        //     var companycode = oEvent.getParameters().selectedItem.getTitle();
        //     var companycodename = oEvent.getParameters().selectedItem.getInfo();
        //     this.getView().byId("companyCode").setValue(companycode);
        //     this.onChangeCompanyCode();
        // },
        _handleValueHelpSearchCountry: function (oEvent) {
            var sValue = oEvent.getParameter("value");
            var oFilter2 = new Filter("Country", FilterOperator.Contains, sValue)
            var oFilter1 = new Filter("CountryName", FilterOperator.Contains, sValue);
            var oFilter = new Filter({
                filters: [oFilter1, oFilter2]
            });

            oEvent.getSource().getBinding("items").filter(oFilter, true);
        },
        _handleValueHelpSearchState:function(oEvent){
            var sValue = oEvent.getParameter("value");
            var oFilter2 = new Filter("PrimaryGeogrlLocation", FilterOperator.Contains, sValue)
            var oFilter1 = new Filter("PrimaryGeogrlLocation_Text", FilterOperator.Contains, sValue);
            var oFilter = new Filter({
                filters: [oFilter1, oFilter2]
            });

            oEvent.getSource().getBinding("items").filter(oFilter, true);
        },

        
        onGetCountry: function () {
            var that = this;
          
            BusyIndicator.show(0);
            setTimeout(function () {
                // Hide BusyIndicator after a delay
                BusyIndicator.hide();

                // AJAX request to fetch Company Codes
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/getcountryforbp",
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        that.globalModel.odatacompanycode = data.data
                        var oModelPayoutCountry = new JSONModel(data);
                        that.getView().setModel(oModelPayoutCountry, "oModelPayoutCountry");

                        // Clear the selected radio button
                        that.getView().byId('radiobutton').setSelectedButton(false);
                    },
                    error: function (e) {
                    },
                });
            });
        },
        onchangecountry: function (oEvent) {
        

            var country = oEvent.getParameters().selectedItem.getTitle();
            var companycodename = oEvent.getParameters().selectedItem.getInfo();
            this.companycodename = companycodename;
            // this.getView().byId("idcountry").setValue(country);

            // Performing asynchronous actions with BusyIndicator
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();

                // Retrieving selected Company Code and making AJAX request
                // let COMPANY_CODE = that.getView().byId("companyCode").getSelectedKey();
                let COUNTRY = that.getView().byId("idcountry").getValue();
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/getprimarygeolocforbp?country=" + companycodename,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        // Process the retrieved data and update the model
                        var oModelCountry = new JSONModel(data.data);
                        oModelCountry.setSizeLimit(500);
                        that.getView().setModel(oModelCountry, "oModelCountry");
                        that.getView().byId("idcountry").setValue(country);
                    },
                    error: function (e) {
                        console.log("error", e);
                    },
                });

                
            });
        },
        onchangestate: function (oEvent) {
            var primaryloc = oEvent.getParameters().selectedItem.getInfo();
            var primarysecloc= oEvent.getParameters().selectedItem.getTitle();
            // this.getView().byId("idstate").setValue(primaryloc);

            // Performing asynchronous actions with BusyIndicator
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();

                // Retrieving selected Company Code and making AJAX request
                // let COMPANY_CODE = that.getView().byId("companyCode").getSelectedKey();
                let COUNTRY = that.getView().byId("idcountry").getValue();
                let Primaryloc = that.getView().byId("idstate").getValue();
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/getsecondarygeolocforbp?country=" + that.companycodename + "&primaryloc=" + primaryloc,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        // Process the retrieved data and update the model
                        var oModelstate = new JSONModel(data.data);
                        oModelstate.setSizeLimit(500);
                        that.getView().setModel(oModelstate, "oModelstate");
                        that.getView().byId("idstate").setValue(primarysecloc);
                    },
                    error: function (e) {
                        console.log("error", e);
                    },
                });

                
            });
        },
        onchangecity:function(oEvent){
            var primarysecloc= oEvent.getParameters().selectedItem.getTitle();
            this.getView().byId("idcity").setValue(primarysecloc);
        },
        onchangecountryadd: function (oEvent) {
        

            var country = oEvent.getParameters().selectedItem.getTitle();
            var companycodename = oEvent.getParameters().selectedItem.getInfo();
            this.companycodename = companycodename;
            // this.getView().byId("country").setValue(companycodename);

            // Performing asynchronous actions with BusyIndicator
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();

                // Retrieving selected Company Code and making AJAX request
                // let COMPANY_CODE = that.getView().byId("companyCode").getSelectedKey();
                let COUNTRY = that.getView().byId("country").getValue();
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + `/getprimarygeolocforbp?country=${companycodename}`,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        // Process the retrieved data and update the model
                        var oModelCountryadd = new JSONModel(data.data);
                        oModelCountryadd.setSizeLimit(500);
                        that.getView().setModel(oModelCountryadd, "oModelCountryadd");
                        that.getView().byId("country").setValue(country);
                    },
                    error: function (e) {
                        console.log("error", e);
                    },
                });

                
            });
        },
        onchangestateadd:function(oEvent){
            var primaryloc = oEvent.getParameters().selectedItem.getInfo();
            var primarysecloc= oEvent.getParameters().selectedItem.getTitle();
            // this.getView().byId("state").setValue(primaryloc);

            // Performing asynchronous actions with BusyIndicator
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();

                // Retrieving selected Company Code and making AJAX request
                // let COMPANY_CODE = that.getView().byId("companyCode").getSelectedKey();
                let COUNTRY = that.getView().byId("country").getValue();
                let Primaryloc = that.getView().byId("state").getValue();
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/getsecondarygeolocforbp?country=" + that.companycodename + "&primaryloc=" + primaryloc,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        // Process the retrieved data and update the model
                        var oModelstateadd = new JSONModel(data.data);
                        oModelstateadd.setSizeLimit(500);
                        that.getView().setModel(oModelstateadd, "oModelstateadd");
                        that.getView().byId("state").setValue(primarysecloc);
                    },
                    error: function (e) {
                        console.log("error", e);
                    },
                });

                
            });
        },
        onchangecityadd:function(oEvent){
            var primarysecloc= oEvent.getParameters().selectedItem.getTitle();
            this.getView().byId("city").setValue(primarysecloc);
        },
        onPostalCodeChange: function (oEvent) {
           
            var inputValue = oEvent.getParameter("postalcode");
            var validNumberPattern = /^\d*\.?\d*$/;
            if (!validNumberPattern.test(inputValue)) { 
                var sanitizedValue = inputValue.replace(/[^\d.]/g, "");
                oEvent.getSource().setValue(sanitizedValue);
            }
        },
        
        onPressJVNumber: function (oEvent) {
            this._pValueHelpDialogCC = undefined;
            var oView = this.getView();
            this._sInputId = oEvent.getSource().getId();

            // create value help dialog
            if (!this._pValueHelpDialogCC) {
                this._pValueHelpDialogCC = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.jvnumberlist",
                    controller: this
                }).then(function (oValueHelpDialog) {
                    oView.addDependent(oValueHelpDialog);
                    return oValueHelpDialog;
                });
            }

            // open value help dialog
            this._pValueHelpDialogCC.then(function (oValueHelpDialog) {
                oValueHelpDialog.open();
            });
        },

        onJVNumberChange: function(oEvent){
            var Partn = oEvent.getParameters().selectedItem.getTitle();
            var PartnName = oEvent.getParameters().selectedItem.getInfo();
            this.getView().byId("jvbpnumber").setValue(Partn);
            this.onChangeJVBP();
        },

        _handleValueHelpSearchCC: function (oEvent) {
            var sValue = oEvent.getParameter("value");
            var oFilter2 = new Filter("CompanyCode", FilterOperator.Contains, sValue)
            var oFilter1 = new Filter("CompanyCodeName", FilterOperator.Contains, sValue);
            var oFilter = new Filter({
                filters: [oFilter1, oFilter2]
            });

            oEvent.getSource().getBinding("items").filter(oFilter, true);
        },

        _handleValueHelpSearchJV: function (oEvent) {
            var sValue = oEvent.getParameter("value");
            var oFilter2 = new Filter("Partn", FilterOperator.Contains, sValue)
            var oFilter1 = new Filter("Name", FilterOperator.Contains, sValue);
            var oFilter = new Filter({
                filters: [oFilter1, oFilter2]
            });

            oEvent.getSource().getBinding("items").filter(oFilter, true);
        },


    });
});