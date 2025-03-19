sap.ui.define([
    "sap/ui/core/mvc/Controller",
    'sap/ui/model/json/JSONModel',
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator',
    "sap/m/MessageToast"

], function (Controller, JSONModel, Filter, FilterOperator, MessageToast) {
    "use strict";

    return Controller.extend("payoutdev.controller.monthly_process", {
        onInit: function () {
            var that = this;
            that.globalModel = that.getOwnerComponent().getModel("globalModel");
            var oModel = new JSONModel(that.globalModel);
            oModel.setSizeLimit(500);
            that.getView().setModel(oModel, "oModel");
            that.URL = that.globalModel.URL
            that.onMonthlyDisplay();

            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/payoutfilterdisplay",
                dataType: "json",
                success: function (data) {
                    var oModelPayoutFilterAll = new JSONModel(data);
                    oModelPayoutFilterAll.setSizeLimit(500);
                    that.getView().setModel(oModelPayoutFilterAll, "oModelPayoutFilterAll");
                }
            });
        },

        onChangeAccountingMonth: function () {
            var that = this;
            var accountingdate = that.getView().byId("idAccounting").getValue();
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/postpaydisplay/" + accountingdate,
                dataType: "json",
                success: function (data) {
                    data.data.forEach(element => {
                        if (element.BEGIN_DATE) {
                            var date = element.BEGIN_DATE.toString();
                            var dataArray = date.split('-');
                            var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
                            element.BEGIN_DATE_FORMAT = format.toString();
                        } else {
                            element.BEGIN_DATE_FORMAT = '';
                        }
                        if (element.END_DATE) {
                            var date = element.END_DATE.toString();
                            var dataArray = date.split('-');
                            var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
                            element.END_DATE_FORMAT = format.toString();
                        } else {
                            element.END_DATE_FORMAT = '';
                        }
                    });

                    var oModelPayoutMonth = new JSONModel(data);
                    oModelPayoutMonth.setSizeLimit(500);
                    that.getView().setModel(oModelPayoutMonth, "oModelPayoutMonth");
                }
            });
        },

        onMonthlyDisplay: function () {
            var that = this;
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/monprojoindisplay",
                dataType: "json",
                success: function (data) {
                    let highest = data.data.reduce((max, shot) => {
                        return shot.PROCESS_ID >= max.PROCESS_ID ? shot : max;
                    });
                    let highestValue = Number(highest.PROCESS_ID);
                    let highestnum = String(highestValue + 1).padStart(7, '0');

                    var oModelProcessMax = new JSONModel({ "MaxID": highestnum });
                    oModelProcessMax.setSizeLimit(500);
                    that.getView().setModel(oModelProcessMax, "oModelProcessMax");
                }
            });
        },

        onResetfilter: function () {
            var oTable = this.getView().byId("idProcessTablePayout");
            var oItemsBinding = oTable.getBinding("items");
            var oFilter = [];
            oItemsBinding.filter(oFilter);
            this.getView().byId("searchFieldCompanyName").setValue("");
            this.getView().byId("searchField").setValue("");
            this.getView().byId("selectstatussel").setSelectedKey("");
            this.getView().byId("payouttypesel").setSelectedKey("");
        },

        onSearch: function () {
            var oTable = this.getView().byId("idProcessTablePayout");
            var oItemsBinding = oTable.getBinding("items");
            var selectedItems = this.getView().byId("searchFieldCompanyName").getValue();
            let selectedVenturee = this.getView().byId("searchField").getValue();
            let selectstatussel = this.getView().byId("selectstatussel").getSelectedKey();
            let payouttypesel = this.getView().byId("payouttypesel").getSelectedKey();

            if (!this.getView().byId("searchFieldCompanyName").getValue()) {
                var companySel = {};
            }
            else {
                var companySel = new Filter("COMPANY_CODE", FilterOperator.EQ, selectedItems);
            }

            if (!this.getView().byId("searchField").getValue()) {
                var ventureSel = {};
            }
            else {
                var ventureSel = new Filter("VENTURE", FilterOperator.EQ, selectedVenturee);
            }

            if (!this.getView().byId("selectstatussel").getSelectedKey()) {
                var selectedPayoutStatus = {};
            }
            else {
                var selectedPayoutStatus = new Filter("STATUS", FilterOperator.EQ, selectstatussel);
            }

            if (!this.getView().byId("payouttypesel").getSelectedKey()) {
                var SelectedPayoutType = {};
            }
            else {
                var SelectedPayoutType = new Filter("PAYOUT_TYPE", FilterOperator.EQ, payouttypesel);
            }

            var oFilter = [companySel, ventureSel, selectedPayoutStatus, SelectedPayoutType];
            oItemsBinding.filter(oFilter, false);
            MessageToast.show("Filter applied!!");
        },

        onpresssavemonthly: function () {
            var oTable = this.getView().byId("idProcessTablePayout");
            var itemIndex = oTable.indexOfItem(oTable.getSelectedItem());
            var processId = this.getView().byId("idprocessID").getValue();
            var selectedProcessMonthly = [];
            if (itemIndex !== -1) {
                var oItems = oTable.getSelectedItems();
                for (var i = 0; i < oItems.length; i++) {
                    var processId = this.getView().byId("idprocessID").getValue();
                    let PayoutIDMonthly = oItems[i].mAggregations.cells[0].getText();
                    selectedProcessMonthly.push({ 'PROCESS_ID': processId, 'PAYOUT_ID': PayoutIDMonthly });
                }
            }

            let data = {
                PROCESS_ID: this.getView().byId("idprocessID").getValue(),
                MONTH_YEAR: this.getView().byId("idAccounting").getValue(),
                MONPRO_ITEMS: selectedProcessMonthly
            }

            var that = this;
            $.ajax({
                url: that.URL + "/monprohdradd",
                type: 'POST',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                data: JSON.stringify(data),
                contentType: 'application/json; charset=utf-8',
                success: function (data) {
                    that.onMonthlyDisplay();
                },
                error: function (e) {
                    console.log("error: " + e);
                }
            });
            MessageToast.show("Items Saved!!");
            that.getView().getModel("oModel").refresh();
            var datas = [];
            var oModelPayoutMonth = new JSONModel(datas);
            oModelPayoutMonth.setSizeLimit(500);
            that.getView().setModel(oModelPayoutMonth, "oModelPayoutMonth");
        },

        onCompanyCodeSelectFilter: function () {
            var that = this;
            let companycode = that.getView().byId("searchFieldCompanyName").getValue();
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/payvendisplay?COMPANY_CODE=%27" + companycode + "%27",
                dataType: "json",
                success: function (data) {
                    var oModelPayoutVentureFilter = new JSONModel(data);
                    oModelPayoutVentureFilter.setSizeLimit(500);
                    that.getView().setModel(oModelPayoutVentureFilter, "oModelPayoutVentureFilter");
                }
            });
        },

        onVentureSelectFilter: function () {
            var that = this;
            let venture = that.getView().byId("searchField").getValue();
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/payoutcostcenterdisplay?VENTURE=%27" + venture + "%27",
                dataType: "json",
                success: function (data) {
                    var oModelPayoutCostCenter1 = new JSONModel(data);
                    oModelPayoutCostCenter1.setSizeLimit(500);
                    that.getView().setModel(oModelPayoutCostCenter1, "oModelPayoutCostCenter1");
                }
            });
        },

        onViewmonthlyDisplay: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RouteMonthlyProcessDisplay");
        },

        onSuggestVenture: function (event) {
            this.oSF = this.getView().byId("searchField");
            var sValue = event.getParameter("suggestValue"),
                aFilters = [];
            if (sValue) {
                aFilters = [
                    new Filter([
                        new Filter("VENTURE", function (sText) {
                            return (sText || "").toUpperCase().indexOf(sValue.toUpperCase()) > -1;
                        })
                    ], false)
                ];
            }
            this.oSF.getBinding("suggestionItems").filter(aFilters);
            this.oSF.suggest();
        },

        onSuggestCompanyName: function (event) {
            this.oSF = this.getView().byId("searchFieldCompanyName");
            var sValue = event.getParameter("suggestValue"),
                aFilters = [];
            if (sValue) {
                aFilters = [
                    new Filter([
                        new Filter("COMPANY_CODE", function (sText) {
                            return (sText || "").toUpperCase().indexOf(sValue.toUpperCase()) > -1;
                        })
                    ], false)
                ];
            }
            this.oSF.getBinding("suggestionItems").filter(aFilters);
            this.oSF.suggest();
        }
    });
});